// Las candidaturas de cada concurso y los votos. Verlas puede cualquiera; presentarse y votar, quien ha entrado con X. Qué concursos hay está en src/lib/comun/concursos.js; cuándo se cierran y qué ha ganado, si se ha cambiado desde /administracion, en la base
import { randomBytes } from 'node:crypto'
import { abre, concurso, CONCURSOS, enOrden, loQuePide, pegaEn, PORQUE, queEspera, queFalta, sePresenta } from '../comun/concursos.js'
import { puede } from '../comun/equipo.js'
import * as base from './base.js'
import { borra, guarda, tira } from './imagenes.js'
import { cabe, rolDe, toca } from './lista.js'
import { autores, conX, id, modera } from './participa.js'
import { apunta } from './registro.js'
import { textoVale } from './revisa.js'
import { limpia, pega } from '../comun/textoDeIdea.js'

export const abierto = c => Date.now() < +new Date(c.hasta) // que no se ha cerrado. Puede que todavía no se vote
const espera = c => !!c.desde && Date.now() < +new Date(c.desde), conEspera = c => c && { ...c, espera: espera(c) }
const puestos = async sql => (await sql`select id, hasta, gano from republica.concursos`).map(({ id, hasta, gano }) => ({ id, hasta: new Date(hasta).toISOString(), gano }))
// Uno, como está ahora. Dentro de una transacción de cambia(), la fecha ya no se mueve hasta que acaba
const uno = async (sql, cual) => conEspera(concurso(cual, await puestos(sql)))
// Todos, con su fecha y sin candidaturas
export const fechas = () => base.lee(async sql => { const l = await puestos(sql); return CONCURSOS.map(c => conEspera(concurso(c.id, l))) })
export const elAbierto = l => l && enOrden(l.filter(c => abierto(c) && !espera(c)))[0] // el que se vota. Si hay varios, el que se cierra antes
// Para lo que se escribe en la página antes de que llegue nada. Al compilar puede no haber base, y entonces vale la fecha del código
export const elDeLaPagina = async cual => process.env.DATABASE_URL ? base.lee(sql => uno(sql, cual)).catch(() => conEspera(concurso(cual))) : conEspera(concurso(cual))
// Una candidatura, para la imagen que enseña X: cómo se llama y sus imágenes. Nada si se ha retirado, si es de otro concurso o si el suyo se ha cerrado. No dice de quién es ni cuántos votos lleva
export const laDeX = async (c, cual) => abierto(c) && /^[0-9a-f]{12}$/.test(cual ?? '') ? base.lee(async sql => (await sql`select id, texto, imagenes from republica.candidaturas where id = ${cual} and concurso = ${c.id} and de in (select id from republica.gente)`)[0]) : undefined
const CERRADO = { mal: 'Este concurso ya está cerrado.' }, noAdmite = c => !abierto(c) ? CERRADO : sePresenta(c) ? null : { mal: queEspera(c) }

// Van por votos y, si empatan, primero la que se presentó antes: así se decide quién gana. yo: la arroba de quien mira, ya comprobada, para decirle cuál es la suya y a cuál ha votado. A quién vota cada cual no sale de aquí. rol: el que tenga, y entonces las que puede retirar llevan «modera»
export const concursos = (yo, rol) => base.lee(async sql => {
  const l = await sql`select c.id, c.concurso, c.de, c.texto, c.porque, c.imagenes, c.cuando, (select count(*)::int from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id) as votos,
      exists (select from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id and v.de = ${yo ? id(yo) : ''}) as votada
    from republica.candidaturas c order by votos desc, c.cuando, c.id`
  const gente = autores(await sql`select * from republica.gente where id in (select de from republica.candidaturas)`, rol), cerrada = puede(rol, 'retirarCerrado'), hay = await puestos(sql)
  return CONCURSOS.map(c => conEspera(concurso(c.id, hay))).map(c => ({ id: c.id, abierto: abierto(c), ...(c.espera && { espera: true }), hasta: c.hasta, ...(c.gano && { gano: c.gano }), candidaturas: l.filter(x => x.concurso === c.id && gente.has(x.de)).map(x => ({ id: x.id, ...gente.get(x.de), texto: x.texto, ...(x.porque && { porque: x.porque }), ...(x.imagenes.length && { imagenes: x.imagenes }), t: new Date(x.cuando).toISOString(), votos: x.votos, ...(yo && { mia: x.de === id(yo), votada: x.votada }), ...(!abierto(c) && { modera: cerrada || undefined }) })) }))
})

const YA = 'Ya te has presentado. Para cambiarla, retira antes la que tienes.', yaEsta = (sql, c, a) => sql`select 1 from republica.candidaturas where concurso = ${c.id} and de = ${id(a)}`
// imagenes: en base64, en el orden en que se enseñan. Se guardan fuera de la transacción, que tardan, y solo a quien ya se sabe que se puede presentar
export async function presenta(a, clave, { concurso: cual, texto, porque, imagenes: suyas = [] }, ip) {
  const c = await base.lee(sql => uno(sql, cual)), t = limpia(texto), p = limpia(porque); if (!c) return { noEsta: true }
  const cerrado = noAdmite(c); if (cerrado) return cerrado
  const mal = pegaEn(c, t) ?? (p && pega(p, PORQUE)); if (mal) return { mal }
  if (!Array.isArray(suyas) || suyas.length > (c.imagenes ?? 0)) return { mal: c.imagenes ? `Caben ${c.imagenes} imágenes como mucho.` : 'Este concurso no lleva imágenes.' }
  const falta = queFalta(c, suyas.length); if (falta) return { mal: `Falta por poner ${falta}.` }
  const no = await conX(a, clave, async (sql, sal) => (await yaEsta(sql, c, a)).length ? { mal: YA } : await cabe(sql, sal, 'candidaturas', ip) ? null : { igual: true, tope: true }); if (no) return no
  if (!await textoVale(p ? `${t}\n${p}` : t)) return { mal: 'El texto no se puede publicar: no pasa la revisión. Prueba a decirlo de otra manera.' }
  const { imagenes, mal: ninguna } = await guarda(suyas); if (ninguna) return { mal: ninguna }
  const nueva = randomBytes(6).toString('hex'); let hecha = false; try {
    const r = await conX(a, clave, async sql => {
      const cerrado = noAdmite(await uno(sql, cual)); if (cerrado) return cerrado // revisarlo todo tarda
      const [i] = await sql`insert into republica.candidaturas (id, concurso, de, texto, porque, imagenes) values (${nueva}, ${c.id}, ${id(a)}, ${t}, nullif(${p}, ''), ${JSON.stringify(imagenes)}::jsonb) on conflict do nothing returning id`
      return i ? { id: i.id } : { mal: (await yaEsta(sql, c, a)).length ? YA : `Ese ${loQuePide(c)} ya lo ha presentado otra persona. Puedes votarlo o buscar otro.` }
    }); hecha = !!r.id; return r
  } catch (e) { // si ha fallado al confirmar, puede que se haya guardado
    hecha = await base.lee(async sql => (await sql`select 1 from republica.candidaturas where id = ${nueva}`).length > 0).catch(() => true); throw e
  } finally { if (!hecha) await tira(imagenes) }
}
// Un voto por persona en cada concurso. Votar a otra lo cambia de sitio, y nadie vota la suya
export const vota = (a, clave, cual, si, ip) => conX(a, clave, async (sql, sal) => {
  const [i] = await sql`select concurso, de from republica.candidaturas where id = ${cual}`, c = i && await uno(sql, i.concurso); if (!c) return { igual: true, noEsta: true }
  if (!abierto(c)) return CERRADO
  if (c.espera) return { mal: queEspera(c) } // los votos que ya hay se quedan como están
  if (i.de === id(a)) return { mal: 'Es la tuya. Tu voto tiene que ser para otra.' }
  if (!si) await sql`delete from republica.votos where concurso = ${c.id} and candidatura = ${cual} and de = ${id(a)}`
  else if (!await cabe(sql, sal, 'votos', ip)) return { igual: true, tope: true }
  else await sql`insert into republica.votos (concurso, de, candidatura) values (${c.id}, ${id(a)}, ${cual}) on conflict (concurso, de) do update set candidatura = excluded.candidatura, cuando = excluded.cuando`
  return { votada: !!si }
})
// La suya, cada cual. La de otra persona, quien modera, y queda en el registro. Con el concurso cerrado, solo el superadmin: si no, quien gana podría cambiar el resultado
export const retira = (a, clave, cual) => conX(a, clave, async (sql, _, g) => {
  const [i] = await sql`select c.concurso, c.de, c.texto, c.porque, p.numero as n, p.rol as r, (select count(*)::int from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id) as votos from republica.candidaturas c join republica.personas p on p.id = c.de where c.id = ${cual}`, ajena = i?.de !== id(a), rol = rolDe(g)
  if (!i || ajena && !modera(rol, i)) return { igual: true, noEsta: true }
  const c = await uno(sql, i.concurso), gano = c?.gano === i.texto; if (!puede(rol, 'retirarCerrado') && !(c && abierto(c))) return CERRADO
  const [ya] = await sql`delete from republica.candidaturas where id = ${cual} returning imagenes`; if (!ya) return { igual: true, noEsta: true }
  if (gano) await sql`update republica.concursos set gano = null where id = ${c.id}` // si no, seguiría saliendo como lo que ganó
  if (ajena) await apunta(sql, g, 'retira-candidatura', i.n, { concurso: i.concurso, votos: i.votos, ...(gano && { gano }) }, i.porque ? `${i.texto}\n${i.porque}` : i.texto)
  await borra(ya.imagenes); return { retirada: true } // al final, que no tiene vuelta atrás. Si no se pueden borrar, no se retira
})

// ---------- Llevarlos, desde /administracion. Solo el superadmin, y queda en el registro
// El «for update» espera a que acaben los votos a medias, y los que vengan detrás ya ven lo nuevo
const lleva = (a, clave, cual, f) => toca(a, clave, async (sql, yo) => {
  if (!puede(rolDe(yo), 'concursos')) return { igual: true, noPuede: true }
  await sql`select 1 from republica.estado for update`; const c = await uno(sql, cual); return c ? f(sql, yo, c) : { igual: true, noEsta: true }
})
const pon = (sql, c, hasta, gano) => sql`insert into republica.concursos (id, hasta, gano) values (${c.id}, ${hasta}::timestamptz, ${gano}::text) on conflict (id) do update set hasta = excluded.hasta, gano = excluded.gano`
// El último segundo de ese día en la península, o nada si no es un día. dia: AAAA-MM-DD
const enMadrid = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'medium' }) // en sueco, la fecha es AAAA-MM-DD
const finDe = dia => typeof dia === 'string' && /^\d{4}-\d\d-\d\d$/.test(dia) ? ['+01:00', '+02:00'].map(z => new Date(`${dia}T23:59:59${z}`)).find(t => +t && enMadrid.format(t) === `${dia} 23:59:59`) : undefined
const LEJOS = 366 * 864e5 // para que un año mal escrito no lo deje abierto para siempre

// Si ya se había cerrado, vuelve a abrirse, y lo que estuviera apuntado como ganador se quita
export function ponFecha(a, clave, cual, dia) {
  const t = finDe(dia); if (!t) return { mal: 'Elige un día.' }
  if (t < Date.now()) return { mal: 'Ese día ya ha pasado.' }
  if (t - Date.now() > LEJOS) return { mal: 'Como mucho, dentro de un año.' }
  return lleva(a, clave, cual, async (sql, yo, c) => {
    if (c.desde && t < new Date(c.desde)) return { igual: true, mal: `No puede ser antes del ${abre(c)}, que es cuando se empieza a votar.` }
    const hasta = t.toISOString(), antes = new Date(c.hasta).toISOString(); if (hasta === antes) return { igual: true }
    await pon(sql, c, hasta, null); await apunta(sql, yo, abierto(c) ? 'cambia-fecha' : 'reabre-concurso', null, { concurso: c.id, antes, hasta }); return {}
  })
}
export const cierraYa = (a, clave, cual) => lleva(a, clave, cual, async (sql, yo, c) => {
  if (!abierto(c)) return { igual: true }
  if (c.espera) return { igual: true, mal: 'Todavía no se vota. Se podrá cerrar cuando empiece.' }
  await pon(sql, c, new Date().toISOString(), null); await apunta(sql, yo, 'cierra-concurso', null, { concurso: c.id, antes: new Date(c.hasta).toISOString() }); return {}
})
// candidatura: su id, o null para quitar la que esté apuntada. Solo vale la más votada, que es lo que dicen las bases. Apuntarla la deja fija: si no, al irse alguien de la lista se iría su voto y podría ganar otra
export const ponGanador = (a, clave, cual, candidatura) => lleva(a, clave, cual, async (sql, yo, c) => {
  if (abierto(c)) return { igual: true, mal: 'El concurso sigue abierto.' }
  if (candidatura === null) { if (!c.gano) return { igual: true }; await pon(sql, c, c.hasta, null); await apunta(sql, yo, 'quita-ganador', null, { concurso: c.id }); return {} }
  if (c.gano) return { igual: true, mal: 'Ya hay una apuntada. Quítala antes.' }
  const [va] = await sql`select c.id, c.texto, p.numero as n, count(*)::int as votos from republica.candidaturas c join republica.votos v on v.concurso = c.concurso and v.candidatura = c.id join republica.personas p on p.id = c.de where c.concurso = ${c.id} group by c.id, p.numero order by votos desc, c.cuando, c.id limit 1`
  if (!va || va.id !== candidatura) return { igual: true, mal: 'Esa no es la más votada. Recarga la página.' }
  await pon(sql, c, c.hasta, va.texto); await apunta(sql, yo, 'apunta-ganador', va.n, { concurso: c.id, votos: va.votos }, va.texto); return {}
})
