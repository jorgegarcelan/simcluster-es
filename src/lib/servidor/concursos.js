// Las candidaturas de cada concurso y los votos. Verlas puede cualquiera; presentarse y votar, quien ha entrado con X. Qué concursos hay está en src/lib/comun/concursos.js
import { randomBytes } from 'node:crypto'
import { concurso, CONCURSOS, pegaEn, PORQUE } from '../comun/concursos.js'
import { puede } from '../comun/equipo.js'
import * as base from './base.js'
import { borra, guarda, tira } from './imagenes.js'
import { cabe, rolDe } from './lista.js'
import { autores, conX, id, modera } from './participa.js'
import { apunta } from './registro.js'
import { textoVale } from './revisa.js'
import { limpia, pega } from '../comun/textoDeIdea.js'

export const abierto = c => Date.now() <= +new Date(c.hasta)
const CERRADO = { mal: 'Este concurso ya está cerrado.' }

// Van por votos y, si empatan, primero la que se presentó antes: así se decide quién gana. yo: la arroba de quien mira, ya comprobada, para decirle cuál es la suya y a cuál ha votado. A quién vota cada cual no sale de aquí. rol: el que tenga, y entonces las que puede retirar llevan «modera»
export const concursos = (yo, rol) => base.lee(async sql => {
  const l = await sql`select c.id, c.concurso, c.de, c.texto, c.porque, c.imagenes, c.cuando, (select count(*)::int from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id) as votos,
      exists (select from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id and v.de = ${yo ? id(yo) : ''}) as votada
    from republica.candidaturas c order by votos desc, c.cuando, c.id`
  const gente = autores(await sql`select * from republica.gente where id in (select de from republica.candidaturas)`, rol), cerrada = puede(rol, 'retirarCerrado')
  return CONCURSOS.map(c => ({ id: c.id, abierto: abierto(c), candidaturas: l.filter(x => x.concurso === c.id && gente.has(x.de)).map(x => ({ id: x.id, ...gente.get(x.de), texto: x.texto, ...(x.porque && { porque: x.porque }), ...(x.imagenes.length && { imagenes: x.imagenes }), t: new Date(x.cuando).toISOString(), votos: x.votos, ...(yo && { mia: x.de === id(yo), votada: x.votada }), ...(!abierto(c) && { modera: cerrada || undefined }) })) }))
})

const YA = 'Ya te has presentado. Para cambiarla, retira antes la que tienes.', yaEsta = (sql, c, a) => sql`select 1 from republica.candidaturas where concurso = ${c.id} and de = ${id(a)}`
// imagenes: en base64, en el orden en que se enseñan. Se guardan fuera de la transacción, que tardan, y solo a quien ya se sabe que se puede presentar
export async function presenta(a, clave, { concurso: cual, texto, porque, imagenes: suyas = [] }, ip) {
  const c = concurso(cual), t = limpia(texto), p = limpia(porque); if (!c) return { noEsta: true }
  if (!abierto(c)) return CERRADO
  const mal = pegaEn(c, t) ?? (p && pega(p, PORQUE)); if (mal) return { mal }
  if (!Array.isArray(suyas) || suyas.length > (c.imagenes ?? 0)) return { mal: c.imagenes ? `Caben ${c.imagenes} imágenes como mucho.` : 'Este concurso no lleva imágenes.' }
  const no = await conX(a, clave, async (sql, sal) => (await yaEsta(sql, c, a)).length ? { mal: YA } : await cabe(sql, sal, 'candidaturas', ip) ? null : { igual: true, tope: true }); if (no) return no
  if (!await textoVale(p ? `${t}\n${p}` : t)) return { mal: 'El texto no se puede publicar: no pasa la revisión. Prueba a decirlo de otra manera.' }
  const { imagenes, mal: ninguna } = await guarda(suyas); if (ninguna) return { mal: ninguna }
  const nueva = randomBytes(6).toString('hex'); let hecha = false; try {
    const r = await conX(a, clave, async sql => {
      if (!abierto(c)) return CERRADO // revisarlo todo tarda
      const [i] = await sql`insert into republica.candidaturas (id, concurso, de, texto, porque, imagenes) values (${nueva}, ${c.id}, ${id(a)}, ${t}, nullif(${p}, ''), ${JSON.stringify(imagenes)}::jsonb) on conflict do nothing returning id`
      return i ? { id: i.id } : { mal: (await yaEsta(sql, c, a)).length ? YA : 'Ese nombre ya lo ha presentado otra persona. Puedes votarlo o buscar otro.' }
    }); hecha = !!r.id; return r
  } catch (e) { // si ha fallado al confirmar, puede que se haya guardado
    hecha = await base.lee(async sql => (await sql`select 1 from republica.candidaturas where id = ${nueva}`).length > 0).catch(() => true); throw e
  } finally { if (!hecha) await tira(imagenes) }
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
// La suya, cada cual. La de otra persona, quien modera, y queda en el registro. Con el concurso cerrado, solo el superadmin: si no, quien gana podría cambiar el resultado
export const retira = (a, clave, cual) => conX(a, clave, async (sql, _, g) => {
  const [i] = await sql`select c.concurso, c.de, c.texto, c.porque, p.numero as n, p.rol as r, (select count(*)::int from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id) as votos from republica.candidaturas c join republica.personas p on p.id = c.de where c.id = ${cual}`, ajena = i?.de !== id(a), rol = rolDe(g)
  if (!i || ajena && !modera(rol, i)) return { igual: true, noEsta: true }
  const c = concurso(i.concurso); if (!puede(rol, 'retirarCerrado') && !(c && abierto(c))) return CERRADO
  const [ya] = await sql`delete from republica.candidaturas where id = ${cual} returning imagenes`; if (!ya) return { igual: true, noEsta: true }
  if (ajena) await apunta(sql, g, 'retira-candidatura', i.n, { concurso: i.concurso, votos: i.votos }, i.porque ? `${i.texto}\n${i.porque}` : i.texto)
  await borra(ya.imagenes); return { retirada: true } // al final, que no tiene vuelta atrás. Si no se pueden borrar, no se retira
})
