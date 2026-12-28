// Las ideas para el país y sus firmas. Verlas puede cualquiera; proponer, firmar y retirar, quien ha entrado con X
import { randomBytes } from 'node:crypto'
import { ETAPAS } from '../comun/etapas.js'
import * as base from './base.js'
import { cabe, persona, toca, ver } from './lista.js'
import { limpia, pega } from './textoDeIdea.js'

const AL_DIA = 3 // las que puede proponer cada persona en 24 horas
const MODERA = ['jgarcelan'] // quien puede retirar las de otra persona
const VISTAS = 500, ULTIMAS = 6 // las ideas que se enseñan, y las firmas que se leen en cada una
const id = a => a.toLowerCase()

export const etapa = v => ETAPAS.some(e => e.n === v) ? v : null
export const modera = a => MODERA.includes(id(a))

// yo: la arroba de quien mira, ya comprobada, para decirle cuáles son suyas y cuáles ha firmado. De quien no sale en el mapa solo se enseña la arroba
export const ideas = yo => base.lee(async sql => {
  const l = await sql`select i.id, i.de, i.etapa, i.texto, i.cuando, (select count(*)::int from espera.firmas where idea = i.id) as firmas,
      (select coalesce(jsonb_agg(arroba order by cuando), '[]') from (select p.arroba, f.cuando from espera.firmas f join espera.personas p on p.id = f.de where f.idea = i.id order by f.cuando desc limit ${ULTIMAS}) u) as ultimas,
      exists (select from espera.firmas where idea = i.id and de = ${yo ? id(yo) : ''}) as firmada
    from espera.ideas i order by i.cuando desc limit ${VISTAS}`
  const gente = new Map((await sql`select * from espera.gente where id in (select de from espera.ideas)`).map(f => [f.id, persona(f)]))
  return l.filter(i => gente.has(i.de)).map(i => {
    const g = gente.get(i.de)
    return { id: i.id, a: g.a, ...(!g.x && { ver: ver(g), k: g.k?.[0] }), etapa: i.etapa, texto: i.texto, t: new Date(i.cuando).toISOString(), firmas: i.firmas, ultimas: i.ultimas, ...(yo && { mia: i.de === id(yo), firmada: i.firmada }) }
  })
})

const conX = (a, clave, f) => toca(a, clave, (sql, g, sal) => g.j ? f(sql, sal) : { igual: true, fuera: true })
export function propone(a, clave, { texto, etapa: e }, ip) {
  const t = limpia(texto), mal = pega(t); if (mal) return { mal }
  return conX(a, clave, async (sql, sal) => {
    const [{ hoy }] = await sql`select count(*)::int as hoy from espera.ideas where de = ${id(a)} and cuando > now() - interval '1 day'`
    if (hoy >= AL_DIA || !await cabe(sql, sal, 'ideas', ip)) return { igual: true, tope: true }
    const [i] = await sql`insert into espera.ideas (id, de, etapa, texto) values (${randomBytes(6).toString('hex')}, ${id(a)}, ${etapa(e)}, ${t}) on conflict (de, texto) do nothing returning id`
    return i ? { id: i.id } : { mal: 'Esa ya la has propuesto.' }
  })
}
// Nadie firma la suya
export const firma = (a, clave, idea, si, ip) => conX(a, clave, async (sql, sal) => {
  const [i] = await sql`select de from espera.ideas where id = ${idea}`; if (!i) return { igual: true, noEsta: true }
  if (i.de === id(a)) return { mal: 'Es tuya: ya cuenta con tu arroba.' }
  if (!si) await sql`delete from espera.firmas where idea = ${idea} and de = ${id(a)}`
  else if (!await cabe(sql, sal, 'firmas', ip)) return { igual: true, tope: true }
  else await sql`insert into espera.firmas (idea, de) values (${idea}, ${id(a)}) on conflict do nothing`
  return { firmada: !!si }
})
export const retira = (a, clave, idea) => conX(a, clave, async sql => {
  const [i] = await sql`delete from espera.ideas where id = ${idea} and (de = ${id(a)} or ${modera(a)}) returning id`; return i ? { retirada: true } : { igual: true, noEsta: true }
})
