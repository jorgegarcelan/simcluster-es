// El registro: qué ha hecho el equipo con lo de otras personas. Solo se le añaden cosas, y la base no deja cambiarlas ni borrarlas
import { randomBytes } from 'node:crypto'
import { HECHOS } from '../comun/equipo.js'
import * as base from './base.js'
import { arroba, persona, rolDe, ver } from './lista.js'

const CUANTOS = 50 // los que se leen de una vez

// Va en la misma transacción que lo que se hace: o las dos cosas o ninguna. yo: quien lo hace. n: el DNIA de a quién se lo hace. detalle: nada que diga quién es. texto: lo que decía lo que se ha retirado, que se borra si esa persona se va de la lista. Devuelve el id de lo apuntado
export async function apunta(sql, yo, que, n, detalle = {}, texto = null) {
  const id = randomBytes(6).toString('hex')
  await sql`insert into republica.registro (id, quien, rol, que, sobre, detalle) values (${id}, ${yo.n}, ${rolDe(yo)}, ${que}, ${n}, ${JSON.stringify(detalle)}::jsonb)`
  if (texto) await sql`insert into republica.registro_textos (registro, de, texto) select ${id}, id, ${texto} from republica.personas where numero = ${n}`
  return id
}

// Lo último, de más nuevo a más viejo. tipo: uno de HECHOS. busca: una arroba, entera o a medias, o un número de DNIA. antes: el id del último que ya tiene. sobre: solo lo que se le ha hecho a ese DNIA
// vuelve: en una idea retirada que se puede volver a publicar, con cuántas firmas volvería. Ver recupera, en ideas.js
export const registro = ({ tipo, busca = '', antes = '', sobre = '' } = {}) => base.lee(async sql => {
  const que = Object.hasOwn(HECHOS, tipo ?? '') ? HECHOS[tipo] : null, a = arroba(busca)?.toLowerCase() ?? '', n = /^\d{1,9}$/.test(busca.trim()) ? +busca : 0, uno = /^\d{1,9}$/.test(sobre) ? +sobre : 0
  if (busca.trim() && !a) return { hechos: [], mas: false }
  const l = await sql`with buscadas as (select numero from republica.personas where position(${a} in id) > 0 union select ${n})
    select r.id, r.cuando, r.quien, r.rol, r.que, r.sobre, r.detalle, t.texto,
        case when r.que = 'retira-idea' and t.texto is not null and not exists (select from republica.ideas i where i.de = t.de and i.texto = t.texto)
          and not exists (select from republica.registro v where v.que = 'recupera-idea' and v.detalle->>'retirada' = r.id) then (select count(*)::int from republica.firmas_retiradas f where f.registro = r.id) end as vuelve
      from republica.registro r left join republica.registro_textos t on t.registro = r.id
    where (${!que} or r.que in (select jsonb_array_elements_text(${JSON.stringify(que ?? [])}::jsonb)))
      and (${!a} or r.quien in (select numero from buscadas) or r.sobre in (select numero from buscadas))
      and (${!sobre} or r.sobre = ${uno}) and (${!antes} or (r.cuando, r.id) < (select cuando, id from republica.registro where id = ${antes}))
    order by r.cuando desc, r.id desc limit ${CUANTOS + 1}`
  const salen = l.slice(0, CUANTOS), numeros = [...new Set(salen.flatMap(h => [h.quien, h.sobre]))]
  // De quien se ha ido de la lista solo queda el número
  const gente = new Map((await sql`select * from republica.gente where numero in (select jsonb_array_elements_text(${JSON.stringify(numeros)}::jsonb)::int)`).map(persona).map(g => [g.n, { n: g.n, a: g.a, ver: ver(g) }])), quien = n => gente.get(n) ?? { n }
  return { hechos: salen.map(h => ({ id: h.id, t: new Date(h.cuando).toISOString(), que: h.que, quien: quien(h.quien), rol: h.rol, ...(h.sobre && { sobre: quien(h.sobre) }), detalle: h.detalle, ...(h.texto && { texto: h.texto }), ...(h.vuelve !== null && { vuelve: h.vuelve }) })), mas: l.length > CUANTOS }
})
