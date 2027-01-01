// Las ideas para el país y sus firmas. Verlas puede cualquiera; proponer, firmar y retirar, quien ha entrado con X
import { randomBytes } from 'node:crypto'
import { seEnmienda } from '../comun/constitucion.js'
import { puede } from '../comun/equipo.js'
import { ETAPAS } from '../comun/etapas.js'
import * as base from './base.js'
import { cabe, rolDe, toca } from './lista.js'
import { autores, conX, id, modera } from './participa.js'
import { apunta } from './registro.js'
import { limpia, pega } from '../comun/textoDeIdea.js'

const AL_DIA = 3 // las que puede proponer cada persona en 24 horas
const VISTAS = 500, ULTIMAS = 6 // de las más nuevas y de las más firmadas, cuántas se enseñan; y las firmas que se leen en cada una

export const etapa = v => ETAPAS.some(e => e.id === v) ? v : null

// yo: la arroba de quien mira, ya comprobada, para decirle cuáles son suyas y cuáles ha firmado. Las suyas salen siempre, para que las pueda retirar. rol: el que tenga, y entonces las que puede retirar llevan «modera». de: solo las de esa persona
export const ideas = (yo, rol, de) => base.lee(async sql => {
  const l = await sql`select i.id, i.de, i.etapa, i.articulo, i.texto, i.cuando, (select count(*)::int from republica.firmas where idea = i.id) as firmas,
      (select coalesce(jsonb_agg(arroba order by cuando), '[]') from (select p.arroba, f.cuando from republica.firmas f join republica.personas p on p.id = f.de where f.idea = i.id order by f.cuando desc limit ${ULTIMAS}) u) as ultimas,
      exists (select from republica.firmas where idea = i.id and de = ${yo ? id(yo) : ''}) as firmada
    from republica.ideas i where case when ${!!de} then i.de = ${de ? id(de) : ''} else i.de = ${yo ? id(yo) : ''}
      or i.id in (select id from republica.ideas order by cuando desc limit ${VISTAS})
      or i.id in (select idea from republica.firmas group by idea order by count(*) desc, max(cuando) desc limit ${VISTAS}) end
    order by i.cuando desc`
  const gente = autores(await sql`select * from republica.gente where id in (select de from republica.ideas)`, rol)
  return l.filter(i => gente.has(i.de)).map(i => ({ id: i.id, ...gente.get(i.de), etapa: i.etapa, ...(i.articulo && { articulo: i.articulo }), texto: i.texto, t: new Date(i.cuando).toISOString(), firmas: i.firmas, ultimas: i.ultimas, ...(yo && { mia: i.de === id(yo), firmada: i.firmada }) }))
})

// Una, para lo que enseña X de su enlace. Nada si se ha retirado. No dice de quién es ni cuántas firmas lleva
export const laDeX = async cual => /^[0-9a-f]{12}$/.test(cual) ? base.lee(async sql => (await sql`select id, texto, articulo from republica.ideas where id = ${cual} and de in (select id from republica.gente)`)[0]) : undefined

// articulo: el que enmienda, si es una enmienda a la Constitución. Las enmiendas son siempre del proceso constituyente
export function propone(a, clave, { texto, etapa: e, articulo = null }, ip) {
  const t = limpia(texto), mal = pega(t); if (mal) return { mal }
  if (articulo !== null && !seEnmienda(articulo)) return { mal: 'Ese artículo no se puede enmendar.' }
  return conX(a, clave, async (sql, sal) => {
    const [{ hoy }] = await sql`select count(*)::int as hoy from republica.ideas where de = ${id(a)} and cuando > now() - interval '1 day'`
    if (hoy >= AL_DIA || !await cabe(sql, sal, 'ideas', ip)) return { igual: true, tope: true }
    if (!articulo && e === 'concursos' && (await sql`select 1 from republica.ideas where etapa = 'concursos' and lower(texto) = lower(${t}) and de <> ${id(a)}`).length) return { mal: 'Ese ya lo ha pedido otra persona. Puedes firmarlo.' } // con dos iguales se repartirían las firmas
    const [i] = await sql`insert into republica.ideas (id, de, etapa, articulo, texto) values (${randomBytes(6).toString('hex')}, ${id(a)}, ${articulo ? 'constituyente' : etapa(e)}, ${articulo}, ${t}) on conflict (de, texto) do nothing returning id`
    return i ? { id: i.id } : { mal: 'Esa ya la has propuesto.' }
  })
}
// Nadie firma la suya
export const firma = (a, clave, idea, si, ip) => conX(a, clave, async (sql, sal) => {
  const [i] = await sql`select de from republica.ideas where id = ${idea}`; if (!i) return { igual: true, noEsta: true }
  if (i.de === id(a)) return { mal: 'Es tuya: ya cuenta con tu arroba.' }
  if (!si) await sql`delete from republica.firmas where idea = ${idea} and de = ${id(a)}`
  else if (!await cabe(sql, sal, 'firmas', ip)) return { igual: true, tope: true }
  else await sql`insert into republica.firmas (idea, de) values (${idea}, ${id(a)}) on conflict do nothing`
  return { firmada: !!si }
})
// La suya, cada cual. La de otra persona, quien modera: queda en el registro, con lo que hace falta para volver a publicarla
export const retira = (a, clave, idea) => conX(a, clave, async (sql, _, g) => {
  const [i] = await sql`select i.de, i.texto, i.articulo, i.etapa, i.cuando, p.numero as n, p.rol as r, (select count(*)::int from republica.firmas where idea = i.id) as firmas from republica.ideas i join republica.personas p on p.id = i.de where i.id = ${idea} for update of i`, ajena = i?.de !== id(a)
  if (!i || ajena && !modera(rolDe(g), i)) return { igual: true, noEsta: true }
  if (ajena) {
    const r = await apunta(sql, g, 'retira-idea', i.n, { firmas: i.firmas, idea, cuando: new Date(i.cuando).toISOString(), ...(i.etapa && { etapa: i.etapa }), ...(i.articulo && { articulo: i.articulo }) }, i.texto)
    await sql`insert into republica.firmas_retiradas (registro, de, cuando) select ${r}, de, cuando from republica.firmas where idea = ${idea}`
  }
  await sql`delete from republica.ideas where id = ${idea}`; return { retirada: true }
})

// Vuelve a publicar una idea que retiró el equipo, como estaba y con las firmas que se conserven. Solo una vez: si después la retira quien la propuso, retirada se queda. retirada: el id de lo que se apuntó en el registro
// De las que se retiraron antes de que se pudiera solo se sabe el texto y el artículo, así que vuelven sin etapa y con la fecha en que se retiraron
export const recupera = (a, clave, retirada) => toca(a, clave, async (sql, yo) => {
  if (!puede(rolDe(yo), 'recuperar')) return { igual: true, noPuede: true }
  const [r] = await sql`select r.detalle as d, r.cuando as t, r.sobre as n, x.de, x.texto from republica.registro r join republica.registro_textos x on x.registro = r.id
    where r.id = ${retirada} and r.que = 'retira-idea' and not exists (select from republica.registro v where v.que = 'recupera-idea' and v.detalle->>'retirada' = r.id)`; if (!r) return { igual: true, noEsta: true }
  const { idea = randomBytes(6).toString('hex'), articulo = null, etapa: e = articulo ? 'constituyente' : null, cuando = new Date(r.t).toISOString() } = r.d
  if (articulo && !seEnmienda(articulo)) return { igual: true, mal: 'Ese artículo ya no se puede enmendar.' }
  const [i] = await sql`insert into republica.ideas (id, de, etapa, articulo, texto, cuando) values (${idea}, ${r.de}, ${e}, ${articulo}, ${r.texto}, ${cuando}::timestamptz) on conflict do nothing returning id`; if (!i) return { igual: true, mal: 'Ya está publicada.' }
  const firmas = await sql`insert into republica.firmas (idea, de, cuando) select ${idea}, de, cuando from republica.firmas_retiradas where registro = ${retirada} returning de`; await sql`delete from republica.firmas_retiradas where registro = ${retirada}`
  await apunta(sql, yo, 'recupera-idea', r.n, { retirada, firmas: firmas.length, ...(articulo && { articulo }) }, r.texto); return {}
})
