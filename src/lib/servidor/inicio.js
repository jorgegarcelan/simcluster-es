// Lo primero que ve quien lleva la web: cuánto hay, cuánto ha llegado cada día y lo último que ha pasado. De los votos solo sale cuántos hay
import { puede } from '../comun/equipo.js'
import * as base from './base.js'
import { abierto, elAbierto, fechas } from './concursos.js'
import { estaCerrada } from './lista.js'
import { registro } from './registro.js'

const DIAS = 30, ULTIMAS = 8
const dia = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid' }) // en sueco, la fecha es AAAA-MM-DD

// { altas: { total, dias }, ideas… }. dias: cuántas cada día, de hace un mes a hoy. Lo que se ha retirado o se ha ido con alguien no cuenta. Quien se apuntó el primer día no tiene fecha, y solo sale en el total
const cifras = dias => base.lee(async sql => {
  const l = await sql`with todo as (select 'altas' as que, alta as t from republica.personas union all select 'ideas', cuando from republica.ideas union all select 'firmas', cuando from republica.firmas
      union all select 'candidaturas', cuando from republica.candidaturas union all select 'votos', cuando from republica.votos union all select 'postales', cuando from republica.postales)
    select que, case when t > now() - interval '32 days' then (t at time zone 'Europe/Madrid')::date::text end as dia, count(*)::int as n from todo group by 1, 2
    union all select que, dia::text, n from republica.citaciones, lateral (values ('citas', citas), ('entran', entran)) as v (que, n)`
  return Object.fromEntries(['altas', 'ideas', 'firmas', 'candidaturas', 'votos', 'citas', 'entran', 'postales'].map(que => { const suyos = l.filter(f => f.que === que); return [que, { total: suyos.reduce((s, f) => s + f.n, 0), dias: dias.map(d => suyos.reduce((s, f) => f.dia === d ? s + f.n : s, 0)) }] }))
})
// Lo último que ha hecho la gente, con la misma forma que lo que hay en el registro
const novedades = () => base.lee(async sql => (await sql`select x.id, x.que, x.t, x.detalle, p.numero as n, p.arroba as a from (
    (select 'alta-' || numero as id, 'se-apunta' as que, alta as t, id as de, jsonb_build_object('numero', numero) as detalle from republica.personas where alta is not null order by alta desc limit ${ULTIMAS})
    union all (select id, 'propone', cuando, de, jsonb_build_object('articulo', articulo) from republica.ideas order by cuando desc limit ${ULTIMAS})
    union all (select id, 'se-presenta', cuando, de, jsonb_build_object('concurso', concurso, 'con', texto) from republica.candidaturas order by cuando desc limit ${ULTIMAS})) x join republica.personas p on p.id = x.de`)
  .map(({ n, a, t, ...h }) => ({ ...h, t: new Date(t).toISOString(), quien: { n, a } })))

export async function porDias() { const hoy = Date.parse(dia.format(Date.now())), dias = Array.from({ length: DIAS }, (_, i) => new Date(hoy - (DIAS - 1 - i) * 864e5).toISOString().slice(0, 10)); return { dias, cifras: await cifras(dias) } }

// Hasta dónde ha llegado la gente: cuánta hay, cuánta ha puesto su provincia, tiene cargo, ha entrado con X, ha jurado el cargo y ha hecho algo alguna vez, que es proponer, firmar, presentarse o votar. Solo cuántas: ni quién ha votado ni quién no
const camino = () => base.lee(async sql => (await sql`select count(*)::int as hay, count(*) filter (where coalesce(provincia, provincia_x) is not null)::int as sitio, count(*) filter (where exists (select from republica.cargos c where c.persona = p.id))::int as cargo, count(*) filter (where sello is not null)::int as x, count(*) filter (where jura is not null)::int as jura,
    count(*) filter (where id in (select de from republica.ideas union select de from republica.firmas union select de from republica.candidaturas union select de from republica.votos))::int as participa from republica.personas p`)[0])

// Lo que ha hecho el equipo solo sale a quien puede ver el registro
export async function inicio(yo) {
  const [suyas, van, gente, { hechos }, parados, l] = await Promise.all([porDias(), camino(), novedades(), puede(yo.rol, 'registro') ? registro() : { hechos: [] }, estaCerrada(), fechas()])
  return { ...suyas, camino: van, ultimo: [...hechos.map(({ texto, ...h }) => h), ...gente].sort((x, y) => x.t < y.t ? 1 : -1).slice(0, ULTIMAS), parados, vota: elAbierto(l)?.hasta }
}

// Lo que espera a quien mira, en cualquier sección. llega: cuándo ha llegado lo que hay que mirar en cada una, de lo más nuevo a lo más viejo, sin lo suyo y de hace un mes como mucho; hasta dónde ha mirado solo lo sabe su navegador. acaban: los concursos a los que les quedan tres días o menos. Lo demás es lo que hay que hacer, y solo sale a quien lo puede hacer
const ACABA = 3 * 864e5, MIRAN = ['personas', 'concursos', 'ideas']
export async function pendiente(yo) {
  const [[{ llega, sin, votados }], l] = await Promise.all([base.lee(sql => sql`select
      (select coalesce(jsonb_agg(jsonb_build_array(x.que, x.t) order by x.t desc), '[]') from (select 'personas' as que, alta as t, id as de from republica.personas union all select 'ideas', cuando, de from republica.ideas union all select 'concursos', cuando, de from republica.candidaturas) x
        join republica.personas p on p.id = x.de where x.t > now() - interval '30 days' and p.numero <> ${yo.n}) as llega,
      (select count(*)::int from republica.personas p where not exists (select from republica.cargos c where c.persona = p.id)) as sin, (select coalesce(jsonb_agg(distinct concurso), '[]') from republica.votos) as votados`), fechas()])
  return {
    llega: Object.fromEntries(MIRAN.map(que => [que, llega.filter(([de]) => de === que).map(([, t]) => new Date(t).toISOString())])), acaban: l.filter(c => abierto(c) && new Date(c.hasta) - Date.now() < ACABA).map(({ id, hasta }) => ({ id, hasta })),
    ...(puede(yo.rol, 'cambiar') && { sinCargo: sin }), ...(puede(yo.rol, 'concursos') && { apuntar: l.filter(c => !abierto(c) && !c.gano && votados.includes(c.id)).map(c => c.id) }),
  }
}
