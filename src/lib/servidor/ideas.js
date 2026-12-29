// Las ideas para el país y sus firmas. Verlas puede cualquiera; proponer, firmar y retirar, quien ha entrado con X
import { randomBytes } from 'node:crypto'
import { seEnmienda } from '../comun/constitucion.js'
import { ETAPAS } from '../comun/etapas.js'
import * as base from './base.js'
import { cabe, rolDe } from './lista.js'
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

// articulo: el que enmienda, si es una enmienda a la Constitución. Las enmiendas son siempre del proceso constituyente
export function propone(a, clave, { texto, etapa: e, articulo = null }, ip) {
  const t = limpia(texto), mal = pega(t); if (mal) return { mal }
  if (articulo !== null && !seEnmienda(articulo)) return { mal: 'Ese artículo no se puede enmendar.' }
  return conX(a, clave, async (sql, sal) => {
    const [{ hoy }] = await sql`select count(*)::int as hoy from republica.ideas where de = ${id(a)} and cuando > now() - interval '1 day'`
    if (hoy >= AL_DIA || !await cabe(sql, sal, 'ideas', ip)) return { igual: true, tope: true }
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
// La suya, cada cual. La de otra persona, quien modera, y queda en el registro
export const retira = (a, clave, idea) => conX(a, clave, async (sql, _, g) => {
  const [i] = await sql`select i.de, i.texto, i.articulo, p.numero as n, p.rol as r, (select count(*)::int from republica.firmas where idea = i.id) as firmas from republica.ideas i join republica.personas p on p.id = i.de where i.id = ${idea}`, ajena = i?.de !== id(a)
  if (!i || ajena && !modera(rolDe(g), i) || !(await sql`delete from republica.ideas where id = ${idea} returning id`).length) return { igual: true, noEsta: true }
  if (ajena) await apunta(sql, g, 'retira-idea', i.n, { firmas: i.firmas, ...(i.articulo && { articulo: i.articulo }) }, i.texto); return { retirada: true }
})
