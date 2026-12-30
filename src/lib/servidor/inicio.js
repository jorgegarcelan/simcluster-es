// Lo primero que ve quien lleva la web: cuánto hay, cuánto ha llegado cada día y lo último que ha pasado. De los votos solo sale cuántos hay
import { puede } from '../comun/equipo.js'
import * as base from './base.js'
import { abierto, fechas } from './concursos.js'
import { estaCerrada } from './lista.js'
import { registro } from './registro.js'

const DIAS = 30, ULTIMAS = 8
const dia = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid' }) // en sueco, la fecha es AAAA-MM-DD

// { altas: { total, dias }, ideas… }. dias: cuántas cada día, de hace un mes a hoy. Lo que se ha retirado o se ha ido con alguien no cuenta. Quien se apuntó el primer día no tiene fecha, y solo sale en el total
const cifras = dias => base.lee(async sql => {
  const l = await sql`with todo as (select 'altas' as que, alta as t from republica.personas union all select 'ideas', cuando from republica.ideas union all select 'firmas', cuando from republica.firmas
      union all select 'candidaturas', cuando from republica.candidaturas union all select 'votos', cuando from republica.votos)
    select que, case when t > now() - interval '32 days' then (t at time zone 'Europe/Madrid')::date::text end as dia, count(*)::int as n from todo group by 1, 2
    union all select que, dia::text, n from republica.citaciones, lateral (values ('citas', citas), ('entran', entran)) as v (que, n)`
  return Object.fromEntries(['altas', 'ideas', 'firmas', 'candidaturas', 'votos', 'citas', 'entran'].map(que => { const suyos = l.filter(f => f.que === que); return [que, { total: suyos.reduce((s, f) => s + f.n, 0), dias: dias.map(d => suyos.reduce((s, f) => f.dia === d ? s + f.n : s, 0)) }] }))
})
// Lo último que ha hecho la gente, con la misma forma que lo que hay en el registro
const novedades = () => base.lee(async sql => (await sql`select x.id, x.que, x.t, x.detalle, p.numero as n, p.arroba as a from (
    (select 'alta-' || numero as id, 'se-apunta' as que, alta as t, id as de, jsonb_build_object('numero', numero) as detalle from republica.personas where alta is not null order by alta desc limit ${ULTIMAS})
    union all (select id, 'propone', cuando, de, jsonb_build_object('articulo', articulo) from republica.ideas order by cuando desc limit ${ULTIMAS})
    union all (select id, 'se-presenta', cuando, de, jsonb_build_object('concurso', concurso, 'con', texto) from republica.candidaturas order by cuando desc limit ${ULTIMAS})) x join republica.personas p on p.id = x.de`)
  .map(({ n, a, t, ...h }) => ({ ...h, t: new Date(t).toISOString(), quien: { n, a } })))

export async function porDias() { const hoy = Date.parse(dia.format(Date.now())), dias = Array.from({ length: DIAS }, (_, i) => new Date(hoy - (DIAS - 1 - i) * 864e5).toISOString().slice(0, 10)); return { dias, cifras: await cifras(dias) } }

// Lo que ha hecho el equipo solo sale a quien puede ver el registro
export async function inicio(yo) {
  const [suyas, gente, { hechos }, parados, l] = await Promise.all([porDias(), novedades(), puede(yo.rol, 'registro') ? registro() : { hechos: [] }, estaCerrada(), fechas()])
  return { ...suyas, ultimo: [...hechos.map(({ texto, ...h }) => h), ...gente].sort((x, y) => x.t < y.t ? 1 : -1).slice(0, ULTIMAS), parados, vota: l.find(abierto)?.hasta }
}
