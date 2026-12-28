// Las candidaturas de cada concurso y los votos. Verlas puede cualquiera; presentarse y votar, quien ha entrado con X. Qué concursos hay está en src/lib/comun/concursos.js
import { randomBytes } from 'node:crypto'
import { concurso, CONCURSOS, pegaEn, PORQUE } from '../comun/concursos.js'
import * as base from './base.js'
import { cabe } from './lista.js'
import { autores, conX, id, modera } from './participa.js'
import { limpia, pega } from '../comun/textoDeIdea.js'

export const abierto = c => Date.now() <= +new Date(c.hasta)
const CERRADO = { mal: 'Este concurso ya está cerrado.' }

// Van por votos y, si empatan, primero la que se presentó antes: así se decide quién gana. yo: la arroba de quien mira, ya comprobada, para decirle cuál es la suya y a cuál ha votado. A quién vota cada cual no sale de aquí
export const concursos = yo => base.lee(async sql => {
  const l = await sql`select c.id, c.concurso, c.de, c.texto, c.porque, c.cuando, (select count(*)::int from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id) as votos,
      exists (select from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id and v.de = ${yo ? id(yo) : ''}) as votada
    from republica.candidaturas c order by votos desc, c.cuando, c.id`
  const gente = autores(await sql`select * from republica.gente where id in (select de from republica.candidaturas)`)
  return CONCURSOS.map(c => ({ id: c.id, abierto: abierto(c), candidaturas: l.filter(x => x.concurso === c.id && gente.has(x.de)).map(x => ({ id: x.id, ...gente.get(x.de), texto: x.texto, ...(x.porque && { porque: x.porque }), t: new Date(x.cuando).toISOString(), votos: x.votos, ...(yo && { mia: x.de === id(yo), votada: x.votada }) })) }))
})

export function presenta(a, clave, { concurso: cual, texto, porque }, ip) {
  const c = concurso(cual), t = limpia(texto), p = limpia(porque); if (!c) return { noEsta: true }
  if (!abierto(c)) return CERRADO
  const mal = pegaEn(c, t) ?? (p && pega(p, PORQUE)); if (mal) return { mal }
  return conX(a, clave, async (sql, sal) => {
    if ((await sql`select 1 from republica.candidaturas where concurso = ${c.id} and de = ${id(a)}`).length) return { mal: 'Ya te has presentado. Para cambiarla, retira antes la que tienes.' }
    if (!await cabe(sql, sal, 'candidaturas', ip)) return { igual: true, tope: true }
    const [i] = await sql`insert into republica.candidaturas (id, concurso, de, texto, porque) values (${randomBytes(6).toString('hex')}, ${c.id}, ${id(a)}, ${t}, nullif(${p}, '')) on conflict do nothing returning id`
    return i ? { id: i.id } : { mal: 'Esa ya la ha presentado otra persona. Puedes votarla.' }
  })
}
// Un voto por persona en cada concurso. Votar a otra lo cambia de sitio, y nadie vota la suya
export const vota = (a, clave, cual, si, ip) => conX(a, clave, async (sql, sal) => {
  const [i] = await sql`select concurso, de from republica.candidaturas where id = ${cual}`, c = i && concurso(i.concurso); if (!c) return { igual: true, noEsta: true }
  if (!abierto(c)) return CERRADO
  if (i.de === id(a)) return { mal: 'Es la tuya. Tu voto tiene que ser para otra.' }
  if (!si) await sql`delete from republica.votos where concurso = ${c.id} and candidatura = ${cual} and de = ${id(a)}`
  else if (!await cabe(sql, sal, 'votos', ip)) return { igual: true, tope: true }
  else await sql`insert into republica.votos (concurso, de, candidatura) values (${c.id}, ${id(a)}, ${cual}) on conflict (concurso, de) do update set candidatura = excluded.candidatura, cuando = excluded.cuando`
  return { votada: !!si }
})
// Con el concurso cerrado, solo quien modera: si no, quien gana podría cambiar el resultado
export const retira = (a, clave, cual) => conX(a, clave, async sql => {
  const [i] = await sql`select concurso, de from republica.candidaturas where id = ${cual}`; if (!i || i.de !== id(a) && !modera(a)) return { igual: true, noEsta: true }
  const c = concurso(i.concurso); if (!modera(a) && !(c && abierto(c))) return CERRADO
  await sql`delete from republica.candidaturas where id = ${cual}`; return { retirada: true }
})
