// El barómetro del CIX. Las encuestas las publica en X quien lleva la web, y aquí se encuentran solas: son las de su cuenta que dicen «barómetro del CIX». X cobra cada lectura, así que se mira de vez en cuando, se guarda y se enseña lo guardado
import { puede, SUPERADMIN } from '../comun/equipo.js'
import { limpia, llano } from '../comun/textoDeIdea.js'
import * as base from './base.js'
import { rolDe, toca } from './lista.js'
import { apunta } from './registro.js'

const CADA = 15, CADA_AL_CERRAR = 3 // los minutos que pasan entre una lectura y otra, y cuando se acaba de cerrar una y falta el resultado
const SENA = 'barometro del cix' // como sale de llano
const clave = () => process.env.X_ENCUESTAS_BEARER_TOKEN

// ---------- Lo que se enseña
const deFila = f => ({ id: f.id, pregunta: f.pregunta, opciones: f.opciones, votos: f.votos, hasta: new Date(f.hasta).toISOString(), cerrada: f.cerrada })
// Las que hay, de más nueva a más vieja. vieja: si toca mirar X otra vez. falta: si además hay una que ya tendría que tener resultado
const lasQueHay = () => base.lee(async sql => {
  const l = await sql`select e.*, s.abierta and (s.encuestas_mirada is null or s.encuestas_mirada < now() - ${CADA}::int * interval '1 minute') as vieja, s.abierta and (s.encuestas_mirada is null or s.encuestas_mirada < now() - ${CADA_AL_CERRAR}::int * interval '1 minute') as al_cerrar
    from republica.estado s left join (select *, hasta <= now() as pasada from republica.encuestas where retirada is null) e on true order by e.hasta desc, e.id desc`
  const falta = l.some(f => f.id && !f.cerrada && f.pasada) && l[0].al_cerrar
  return { encuestas: l.filter(f => f.id).map(deFila), vieja: !!clave() && (l[0].vieja || falta), falta: !!clave() && falta }
})
// Para la página. luego: lo que deja algo para después de contestar. Quien llega no espera a X, menos si se acaba de cerrar una, que entonces viene a ver el resultado
export async function encuestas(luego) {
  const r = await lasQueHay(); if (!r.vieja) return r.encuestas
  const mira = () => actualiza().catch(e => console.error('No se han podido leer las encuestas:', e.message))
  if (!r.falta) { luego(mira); return r.encuestas }
  await mira(); return (await lasQueHay()).encuestas
}
export const encuesta = id => base.lee(async sql => { const [f] = await sql`select * from republica.encuestas where id = ${id} and retirada is null`; return f ? deFila(f) : null })

// ---------- Lo que se lee de X
// Los campos van por expansions y poll.fields porque se llaman igual en toda la documentación de X: el de los campos del post cambia de nombre de una página a otra
const CAMPOS = { expansions: 'author_id,attachments.poll_ids', 'poll.fields': 'end_datetime,options,voting_status' }
async function pide(ruta, q) {
  const r = await fetch(`https://api.x.com/2${ruta}?${new URLSearchParams({ ...q, ...CAMPOS })}`, { headers: { authorization: `Bearer ${clave()}` }, signal: AbortSignal.timeout(4000) })
  if (!r.ok) throw new Error(`X ha contestado ${r.status}`); return r.json()
}
// X manda &, < y > como en HTML
const suelto = t => limpia(t.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'))
// La pregunta es lo que va entre ¿ y ?. Si no hay, todo lo que dice el post menos los enlaces y el nombre del barómetro
const laPregunta = t => (/¿[^?]+\?/.exec(t)?.[0] ?? t.replace(/https?:\/\/\S+/g, '').replace(/(el )?bar[oó]metro del cix[\s:.,-]*/giu, '').trim()).slice(0, 300) || 'El barómetro del CIX'
// Las encuestas que hay en lo que contesta X, si son de esa cuenta. Se mira el número, y no la arroba, que la puede coger otra persona
function lee({ data = [], includes }, cuenta) {
  const hay = new Map((includes?.polls ?? []).map(p => [p.id, p]))
  return data.flatMap(t => {
    const p = hay.get(t.attachments?.poll_ids?.[0]), dice = suelto(t.text ?? ''); if (!p || t.author_id !== cuenta || !llano(dice).includes(SENA) || Number.isNaN(Date.parse(p.end_datetime))) return []
    const cerrada = p.voting_status === 'closed', l = p.options.toSorted((a, b) => a.position - b.position)
    return [{ id: t.id, pregunta: laPregunta(dice), opciones: l.map(o => cerrada ? [suelto(o.label), o.votes] : [suelto(o.label)]), votos: l.reduce((s, o) => s + o.votes, 0), hasta: p.end_datetime, cerrada }]
  })
}
// Mira X, si toca, y lo guarda. ya: aunque no toque. Devuelve si ha mirado
// El turno se apunta antes de preguntar. Así, entre todas las visitas mira una, y si X falla tampoco se le pregunta sin parar
export async function actualiza({ ya = false } = {}) {
  if (!clave()) return false
  const turno = await base.cambia(async sql => {
    const [e] = await sql`update republica.estado set encuestas_mirada = now() where abierta and (${ya} or encuestas_mirada is null
      or encuestas_mirada < now() - case when exists (select from republica.encuestas where not cerrada and retirada is null and hasta <= now()) then ${CADA_AL_CERRAR}::int else ${CADA}::int end * interval '1 minute') returning 1 as si`
    const [g] = e ? await sql`select arroba as a, cuenta from republica.personas where numero = ${SUPERADMIN} and cuenta is not null` : []
    return g && { ...g, sinCerrar: (await sql`select id from republica.encuestas where not cerrada and retirada is null`).map(f => f.id) }
  }); if (!turno) return false
  // La búsqueda solo llega a los últimos siete días. Las que se conocen y todavía no tienen resultado se piden por su número, que no caduca
  const l = lee(await pide('/tweets/search/recent', { query: `("barómetro del CIX" OR "barometro del CIX") from:${turno.a} -is:retweet`, max_results: 100 }), turno.cuenta)
  const faltan = turno.sinCerrar.filter(id => !l.some(e => e.id === id)).slice(0, 100), otras = faltan.length ? await pide('/tweets', { ids: faltan.join() }) : {}; l.push(...lee(otras, turno.cuenta))
  const borradas = (otras.errors ?? []).filter(e => e.type?.endsWith('/resource-not-found')).map(e => e.resource_id ?? e.value).filter(id => faltan.includes(id))
  // Lo retirado no vuelve, y un resultado que ya se sabe no cambia
  await base.cambia(async sql => {
    await sql`insert into republica.encuestas (id, pregunta, opciones, votos, hasta, cerrada) select * from jsonb_to_recordset(${JSON.stringify(l)}::jsonb) as x (id text, pregunta text, opciones jsonb, votos int, hasta timestamptz, cerrada boolean)
      on conflict (id) do update set pregunta = excluded.pregunta, opciones = excluded.opciones, votos = excluded.votos, hasta = excluded.hasta, cerrada = excluded.cerrada where not encuestas.cerrada and encuestas.retirada is null`
    await sql`delete from republica.encuestas where id in (select jsonb_array_elements_text(${JSON.stringify(borradas)}::jsonb)) and not cerrada and retirada is null`
    await sql`update republica.estado set encuestas_bien = now()`
  })
  return true
}

// ---------- Para /administracion
// Todas, también las retiradas, y cómo va la lectura: si hay clave, si se sabe cuál es la cuenta, cuándo se miró X y cuándo fue bien
export const paraElEquipo = () => base.lee(async sql => {
  const [s] = await sql`select encuestas_mirada as mirada, encuestas_bien as bien, exists (select from republica.personas where numero = ${SUPERADMIN} and cuenta is not null) as cuenta from republica.estado`, t = d => d && new Date(d).toISOString()
  return { encuestas: (await sql`select * from republica.encuestas order by hasta desc, id desc`).map(f => ({ ...deFila(f), retirada: t(f.retirada) })), clave: !!clave(), cuenta: s.cuenta, mirada: t(s.mirada), bien: t(s.bien) }
})
export const retira = (a, clave, cual) => toca(a, clave, async (sql, yo) => {
  if (!puede(rolDe(yo), 'encuestas')) return { igual: true, noPuede: true }
  const [e] = await sql`update republica.encuestas set retirada = now() where id = ${cual} and retirada is null returning pregunta, votos`; if (!e) return { igual: true, noEsta: true }
  await apunta(sql, yo, 'retira-encuesta', null, { pregunta: e.pregunta, votos: e.votos }); return {}
})
// Mirar X ahora, para quien la acaba de publicar y no quiere esperar. X tarda, así que se comprueba antes si puede
export async function miraYa(a, clave) {
  const r = await toca(a, clave, async (sql, yo) => ({ igual: true, noPuede: !puede(rolDe(yo), 'encuestas') })); if (r.fuera || r.noPuede) return r
  try { return await actualiza({ ya: true }) ? {} : { mal: 'No se puede mirar X: falta la clave o tu cuenta.' } } catch (e) { if (e.cerrada) throw e; console.error('No se han podido leer las encuestas:', e.message); return { mal: 'X no ha contestado bien. Prueba dentro de un rato.' } }
}
