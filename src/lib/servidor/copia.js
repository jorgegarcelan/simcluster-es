// Las copias de la lista: guardarlas, compararlas y restaurarlas. Una copia es la lista entera en un JSON:
//   n: el último número dado; gente: las personas, como las explica lista.js; listos: los cargos preparados, por arroba en minúsculas; hoy: los topes del día, { dia, sal, altas: { conexión: veces }, busca, cargos, entradas… }; ideas: [{ id, a: de quién, e: etapa, m: el artículo que enmienda, x: texto, t: cuándo, f: [[quién firma, cuándo]…] }], que falta en las copias de antes de que las hubiera; candidaturas: [{ id, c: concurso, a: de quién, x: texto, q: por qué, i: los nombres de sus imágenes, t: cuándo, v: [[quién la vota, cuándo]…] }], lo mismo; registro: [{ id, t: cuándo, q: el número de quien lo hizo, r: su rol, h: qué hizo, s: el número de a quién, d: los detalles, x: lo que decía lo retirado }], también; vetos: [{ i: la cuenta de X, o a: la arroba si no se sabe cuál es, n: el número que tenía, q: el de quien lo puso, t: cuándo }], también; concursos: [{ c: concurso, h: hasta cuándo, g: qué ha ganado }], los que se han cambiado desde /administracion, también; embajadas: [{ e: país, n: su número, t: cuándo se abrió, a: quién la abrió, o null si ya no está, f: [[quién ha estado al frente, desde cuándo]…] }], también; estrenos: [{ p: provincia, t: cuándo se estrenó, a: quién la estrenó }], sin fecha si ya tenía gente antes de que se apuntara y sin nombre si no se sabe, también; postales: [{ id, a: de quién, b: para quién, p: desde qué provincia, e: desde qué país, m: el mensaje, t: cuándo }], también; encuestas: [{ id, q: pregunta, o: sus respuestas, v: votos en total, h: cuándo se cierra, c: si ya tiene resultado, r: cuándo se retiró }], también
import { del, get, list, put } from '@vercel/blob'
import * as base from './base.js'
import { asunto } from './cargo.js'
import { persona, vive } from './lista.js'

const CARPETA = 'copias/', DIAS = 14, SIN_HOY = { dia: '', sal: '', altas: {} }
const id = a => a.toLowerCase(), firme = (mensaje, mas) => Object.assign(new Error(mensaje), { firme: true, ...mas })

// ---------- De las tablas a un JSON, en una sola consulta para que todo sea del mismo momento
async function saca(sql) {
  const [f] = await sql`select (select ultimo from republica.estado) as n,
    (select coalesce(jsonb_agg(to_jsonb(g) - 'al_frente' || '{"abrio": []}' order by numero), '[]') from republica.gente g) as gente,
    (select coalesce(jsonb_object_agg(de, suyos), '{}') from (select de, jsonb_agg(jsonb_build_array(cargo, porque) order by orden) as suyos from republica.cargos where preparado group by de) c) as listos,
    (select jsonb_build_object('dia', dia, 'sal', sal) from republica.dias order by dia desc limit 1) as dia,
    (select coalesce(jsonb_object_agg(que, veces), '{}') from (select que, jsonb_object_agg(conexion, veces) as veces from republica.topes where dia = (select max(dia) from republica.dias) and conexion <> '*' group by que) t) as topes,
    (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'a', i.de, 'e', i.etapa, 'm', i.articulo, 'x', i.texto, 't', i.cuando, 'f', (select coalesce(jsonb_agg(jsonb_build_array(f.de, f.cuando) order by f.cuando, f.de), '[]') from republica.firmas f where f.idea = i.id)) order by i.cuando, i.id), '[]') from republica.ideas i) as ideas,
    (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'c', c.concurso, 'a', c.de, 'x', c.texto, 'q', c.porque, 'i', c.imagenes, 't', c.cuando, 'v', (select coalesce(jsonb_agg(jsonb_build_array(v.de, v.cuando) order by v.cuando, v.de), '[]') from republica.votos v where v.concurso = c.concurso and v.candidatura = c.id)) order by c.cuando, c.id), '[]') from republica.candidaturas c) as candidaturas,
    (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 't', r.cuando, 'q', r.quien, 'r', r.rol, 'h', r.que, 's', r.sobre, 'd', r.detalle, 'x', t.texto) order by r.cuando, r.id), '[]') from republica.registro r left join republica.registro_textos t on t.registro = r.id) as registro,
    (select coalesce(jsonb_agg(jsonb_build_object('i', cuenta, 'a', arroba, 'n', numero, 'q', quien, 't', cuando) order by numero), '[]') from republica.vetos) as vetos,
    (select coalesce(jsonb_agg(jsonb_build_object('c', id, 'h', hasta, 'g', gano) order by id), '[]') from republica.concursos) as concursos,
    (select coalesce(jsonb_agg(jsonb_build_object('e', e.pais, 'n', e.numero, 't', e.abierta, 'a', e.persona, 'f', (select coalesce(jsonb_agg(jsonb_build_array(f.persona, f.desde) order by f.desde), '[]') from republica.embajadores f where f.pais = e.pais)) order by e.numero), '[]') from republica.embajadas e) as embajadas,
    (select coalesce(jsonb_agg(jsonb_build_object('p', provincia, 't', estrenada, 'a', persona) order by provincia), '[]') from republica.estrenos) as estrenos,
    (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'a', de, 'b', para, 'p', provincia, 'e', pais, 'm', mensaje, 't', cuando) order by cuando, id), '[]') from republica.postales) as postales,
    (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'q', pregunta, 'o', opciones, 'v', votos, 'h', hasta, 'c', cerrada, 'r', retirada) order by hasta, id), '[]') from republica.encuestas) as encuestas`
  return { n: f.n, gente: f.gente.map(persona), hoy: { ...SIN_HOY, ...f.dia, ...f.topes }, listos: f.listos, ideas: f.ideas, candidaturas: f.candidaturas, registro: f.registro, vetos: f.vetos, concursos: f.concursos, embajadas: f.embajadas, estrenos: f.estrenos, postales: f.postales, encuestas: f.encuestas }
}
export const vuelca = () => base.lee(saca)

// Las ideas o las candidaturas de quien está en la lista, y en ellas, solo sus firmas o sus votos. c: el campo donde van
const deQuienEsta = (gente, l, c) => { const esta = new Set(gente.map(g => id(g.a))); return l.filter(i => esta.has(i.a)).map(i => ({ ...i, [c]: i[c].filter(([de]) => esta.has(de)) })) }

// ---------- De un JSON a las tablas. Quita lo que haya, así que solo se puede con la lista cerrada. Si algo no queda igual, no se cambia nada
// conserva: al restaurar una copia, los números que se hayan dado después no se vuelven a dar, y los topes del día siguen contando
export const mete = (lista, conserva) => base.cambia(async sql => {
  const [{ abierta, ultimo }] = await sql`select abierta, ultimo from republica.estado for update`; if (abierta) throw firme('La lista está abierta. Ciérrala antes, o se perderá quien se apunte mientras tanto.')
  const mal = revisa(lista); if (mal.length) throw firme('Esa lista no se puede meter en las tablas.', { mal })
  const json = filas => JSON.stringify(filas), cargos = (de, preparado, l) => l.map(([cargo, porque], i) => ({ de: id(de), preparado, orden: i + 1, cargo, porque, asunto: asunto(cargo) }))
  // Al quitar a la gente se van sus ideas y sus candidaturas. Si la copia es de antes de que las hubiera, se vuelven a poner las que hay de quien siga estando
  const hay = lista.ideas && lista.candidaturas && lista.embajadas && lista.estrenos && lista.postales ? {} : await saca(sql)
  // Los vetos no se deshacen: se quedan los que hay y se suman los de la copia, menos los que se hayan levantado después. Quien está en uno no vuelve con la copia. Se quitan mientras se mete a la gente, que ya viene mirada, para que la base no pare la copia entera por una arroba que ahora es de otra persona
  const registro = lista.registro ?? [], levantados = [...await sql`select sobre as s, cuando as t from republica.registro where que = 'levanta-veto'`, ...registro.filter(r => r.h === 'levanta-veto')], puestos = await sql`delete from republica.vetos returning cuenta as i, arroba as a, numero as n, quien as q, cuando as t`
  const vetos = [...puestos, ...(lista.vetos ?? []).filter(v => (v.i || v.a) && !puestos.some(p => p.n === v.n) && !levantados.some(l => l.s === v.n && new Date(l.t) >= new Date(v.t)))]
  const gente = lista.gente.filter(g => !vetos.some(v => v.n === g.n || (v.i ? v.i === g.i : !g.i && v.a === id(g.a))))
  const ideas = deQuienEsta(gente, lista.ideas ?? hay.ideas, 'f'), candidaturas = deQuienEsta(gente, lista.candidaturas ?? hay.candidaturas, 'v')
  const esta = a => gente.some(g => id(g.a) === a), embajadas = (lista.embajadas ?? hay.embajadas).map(x => ({ ...x, a: esta(x.a) ? x.a : null, f: x.f.filter(([a]) => esta(a)) }))
  // Si con una copia de antes vuelve gente a una provincia que no estaba estrenada, se apunta sin nombre, para que no la estrene quien llegue después
  const estrenos = (lista.estrenos ?? hay.estrenos).map(x => ({ ...x, a: esta(x.a) ? x.a : null })); for (const g of gente) { const p = vive(g); if (p && p !== '00' && !g.x && !estrenos.some(x => x.p === p)) estrenos.push({ p, t: null, a: null }) }
  const postales = (lista.postales ?? hay.postales).filter(x => esta(x.a) && esta(x.b))
  const textos = await sql`select registro as id, texto as x from republica.registro_textos` // se van con la gente, y hay que volver a ponerlos
  await sql`delete from republica.personas`; await sql`delete from republica.cargos`
  await sql`insert into republica.personas (arroba, numero, alta, clave, sello, provincia, provincia_x, en_mapa, buscada, cambios, cuenta, rol, pais, pais_desde, jura, jurada)
    select * from jsonb_to_recordset(${json(gente.map(g => ({ arroba: g.a, numero: g.n, alta: g.t, clave: g.c, sello: g.j ? g.j === 1 ? 'x' : String(g.j) : null, provincia: g.p, provincia_x: g.px, en_mapa: !g.x, buscada: !!g.b, cambios: g.v ?? 0, cuenta: g.i, rol: g.r, pais: g.e, pais_desde: g.et, jura: g.y?.[0], jurada: g.y?.[1] })))}::jsonb)
    as x (arroba text, numero int, alta timestamptz, clave text, sello text, provincia text, provincia_x text, en_mapa boolean, buscada boolean, cambios int, cuenta text, rol text, pais text, pais_desde timestamptz, jura text, jurada timestamptz)`
  await sql`delete from republica.embajadas` // las que se acaban de abrir solas al meter a la gente
  await sql`insert into republica.embajadas (pais, numero, abierta, persona) select * from jsonb_to_recordset(${json(embajadas)}::jsonb) as x (e text, n int, t timestamptz, a text)`
  await sql`insert into republica.embajadores (pais, persona, desde) select * from jsonb_to_recordset(${json(embajadas.flatMap(({ e, f }) => f.map(([persona, desde]) => ({ e, persona, desde }))))}::jsonb) as x (e text, persona text, desde timestamptz)`
  await sql`delete from republica.estrenos` // lo mismo
  await sql`insert into republica.estrenos (provincia, estrenada, persona) select * from jsonb_to_recordset(${json(estrenos)}::jsonb) as x (p text, t timestamptz, a text)`
  await sql`insert into republica.sesiones (persona, clave, orden) select * from jsonb_to_recordset(${json(gente.flatMap(g => (g.s ?? []).map((clave, i) => ({ persona: id(g.a), clave, orden: i + 1 }))))}::jsonb) as x (persona text, clave text, orden int)`
  await sql`insert into republica.cargos (de, preparado, orden, cargo, porque, asunto)
    select * from jsonb_to_recordset(${json([...gente.flatMap(g => cargos(g.a, false, g.k ? [g.k, ...(g.o ?? [])] : [])), ...Object.entries(lista.listos ?? {}).flatMap(([a, l]) => cargos(a, true, l))])}::jsonb)
    as x (de text, preparado boolean, orden int, cargo text, porque text, asunto text)`
  await sql`insert into republica.ideas (id, de, etapa, articulo, texto, cuando) select * from jsonb_to_recordset(${json(ideas)}::jsonb) as x (id text, a text, e text, m text, x text, t timestamptz)`
  await sql`insert into republica.firmas (idea, de, cuando) select * from jsonb_to_recordset(${json(ideas.flatMap(i => i.f.map(([de, cuando]) => ({ idea: i.id, de, cuando }))))}::jsonb) as x (idea text, de text, cuando timestamptz)`
  await sql`insert into republica.candidaturas (id, concurso, de, texto, porque, imagenes, cuando) select id, c, a, x, q, coalesce(i, '[]'), t from jsonb_to_recordset(${json(candidaturas)}::jsonb) as x (id text, c text, a text, x text, q text, i jsonb, t timestamptz)`
  await sql`insert into republica.votos (concurso, candidatura, de, cuando) select * from jsonb_to_recordset(${json(candidaturas.flatMap(c => c.v.map(([de, cuando]) => ({ concurso: c.c, candidatura: c.id, de, cuando }))))}::jsonb) as x (concurso text, candidatura text, de text, cuando timestamptz)`
  await sql`insert into republica.postales (id, de, para, provincia, pais, mensaje, cuando, dia) select id, a, b, p, e, m, t, (t at time zone 'Europe/Madrid')::date from jsonb_to_recordset(${json(postales)}::jsonb) as x (id text, a text, b text, p text, e text, m text, t timestamptz)`
  if (lista.concursos) { await sql`delete from republica.concursos`; await sql`insert into republica.concursos (id, hasta, gano) select c, h, g from jsonb_to_recordset(${json(lista.concursos)}::jsonb) as x (c text, h timestamptz, g text)` }
  await sql`insert into republica.vetos (cuenta, arroba, numero, quien, cuando) select i, a, n, q, t from jsonb_to_recordset(${json(vetos)}::jsonb) as x (i text, a text, n int, q int, t timestamptz) on conflict do nothing`
  // Las encuestas del barómetro tampoco se deshacen: se ponen las que falten. Las que hay están más al día, y una retirada después de la copia sigue retirada
  await sql`insert into republica.encuestas (id, pregunta, opciones, votos, hasta, cerrada, retirada) select id, q, o, v, h, c, r from jsonb_to_recordset(${json(lista.encuestas ?? [])}::jsonb) as x (id text, q text, o jsonb, v int, h timestamptz, c boolean, r timestamptz) on conflict do nothing`
  // El registro no se deshace: a lo que haya se le suma lo que falte. Los textos, solo de quien está
  await sql`insert into republica.registro (id, cuando, quien, rol, que, sobre, detalle) select id, t, q, r, h, s, d from jsonb_to_recordset(${json(registro)}::jsonb) as x (id text, t timestamptz, q int, r text, h text, s int, d jsonb) on conflict do nothing`
  await sql`insert into republica.registro_textos (registro, de, texto) select r.id, p.id, x.x from jsonb_to_recordset(${json([...textos, ...registro.filter(r => r.x)])}::jsonb) as x (id text, x text) join republica.registro r on r.id = x.id join republica.personas p on p.numero = r.sobre on conflict do nothing`
  if (!conserva) {
    const { dia, sal, ...topes } = lista.hoy; await sql`delete from republica.dias`
    if (dia) await sql`insert into republica.dias (dia, sal) values (${dia}::date, ${sal})`
    if (dia) await sql`with t as (select * from jsonb_to_recordset(${json(Object.entries(topes).flatMap(([que, l]) => Object.entries(l).map(([conexion, veces]) => ({ que, conexion, veces }))))}::jsonb) as x (que text, conexion text, veces int))
      insert into republica.topes (dia, que, conexion, veces) select ${dia}::date, * from (select * from t union all select que, '*', sum(veces) from t group by que) x`
  }
  await sql`update republica.estado set ultimo = ${conserva ? Math.max(ultimo, lista.n) : lista.n}`
  const faltas = compara({ ...lista, gente, ideas, candidaturas, vetos, embajadas, estrenos, postales }, await saca(sql), { conserva }); if (faltas.length) throw firme('No ha quedado igual, y no se ha cambiado nada.', { mal: faltas })
  return gente.length
})
export const abre = si => base.cambia(async sql => { await sql`select 1 from republica.estado for update`; await sql`update republica.estado set abierta = ${si}` }) // el «for update» espera a que acaben los cambios a medias

// ---------- Comparar dos listas, persona a persona
const CAMPOS = { a: 'la arroba', n: 'el número', t: 'la fecha', c: 'la clave de su enlace', k: 'el cargo', o: 'las otras propuestas', v: 'las veces que ha cambiado de cargo', b: 'si se han buscado sus tuits', p: 'la provincia', px: 'la provincia de su perfil', e: 'el país', et: 'desde cuándo está en su embajada', i: 'la cuenta de X', j: 'el sello', s: 'las sesiones', x: 'si sale en el mapa', r: 'el rol', y: 'la jura del cargo' }
// Que falte un campo es lo mismo que tenerlo vacío, y las fechas se comparan por el momento que dicen
const valor = (g, c) => JSON.stringify(['t', 'et'].includes(c) && g[c] ? +new Date(g[c]) : Array.isArray(g[c]) && !g[c].length ? null : g[c] || null)
const iguales = (x, y) => JSON.stringify(ordena(x)) === JSON.stringify(ordena(y)), ordena = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, ordena(o[k])])) : o
const llenos = (o = {}) => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'object' ? Object.keys(v).length : v))
const porMomento = (l, c) => l.map(({ m, i: imagenes, ...i }) => ({ ...i, ...(m && { m }), ...(imagenes?.length && { i: imagenes }), t: +new Date(i.t), [c]: i[c].map(([de, t]) => [de, +new Date(t)]) })).sort((x, y) => x.id < y.id ? -1 : 1)
// Lo que tiene de distinto la segunda respecto a la primera. Dice en qué se diferencian, sin enseñar claves
export function compara(una, otra, { conserva } = {}) {
  const deUna = new Map(una.gente.map(g => [id(g.a), g])), deOtra = new Map(otra.gente.map(g => [id(g.a), g])), r = []
  for (const [a, g] of deUna) {
    const h = deOtra.get(a); if (!h) { r.push(`Falta @${g.a}, el número ${g.n}.`); continue }
    const en = [...new Set([...Object.keys(g), ...Object.keys(h)])].filter(c => valor(g, c) !== valor(h, c)); if (en.length) r.push(`@${g.a}: cambia ${en.map(c => CAMPOS[c] ?? `«${c}», que no sé qué es`).join(', ')}.`)
  }
  for (const [a, g] of deOtra) if (!deUna.has(a)) r.push(`Sobra @${g.a}, el número ${g.n}.`)
  if (conserva ? otra.n < una.n : otra.n !== una.n) r.push(`El último número era ${una.n} y ahora es ${otra.n}.`)
  if (!iguales(llenos(una.listos), llenos(otra.listos))) r.push('Cambian los cargos preparados.')
  if (una.ideas && !iguales(porMomento(una.ideas, 'f'), porMomento(otra.ideas, 'f'))) r.push('Cambian las ideas o sus firmas.')
  if (una.candidaturas && !iguales(porMomento(una.candidaturas, 'v'), porMomento(otra.candidaturas, 'v'))) r.push('Cambian los concursos o sus votos.')
  const plazos = l => l.map(({ h, ...c }) => ({ ...c, h: +new Date(h) })); if (una.concursos && !iguales(plazos(una.concursos), plazos(otra.concursos ?? []))) r.push('Cambia cuándo se cierra un concurso o qué ha ganado.')
  const abiertas = l => l.map(x => [x.e, x.n, +new Date(x.t), x.a, x.f.map(([a, t]) => [a, +new Date(t)])]); if (una.embajadas && !iguales(abiertas(una.embajadas), abiertas(otra.embajadas ?? []))) r.push('Cambia una embajada: su número, quién la abrió, quién ha estado al frente o cuándo.')
  const estrenadas = l => l.map(x => [x.p, x.t && +new Date(x.t), x.a]).sort(([x], [y]) => x < y ? -1 : 1); if (una.estrenos && !iguales(estrenadas(una.estrenos), estrenadas(otra.estrenos ?? []))) r.push('Cambia qué provincias se han estrenado, quién o cuándo.')
  const mandadas = l => l.map(x => [x.id, x.a, x.b, x.p, x.e ?? null, x.m, +new Date(x.t)]).sort(([x], [y]) => x < y ? -1 : 1); if (una.postales && !iguales(mandadas(una.postales), mandadas(otra.postales ?? []))) r.push('Cambian las postales.')
  const hechos = l => new Map(l.map(({ x, t, ...h }) => [h.id, { ...h, t: +new Date(t) }])), tiene = hechos(otra.registro ?? []); if ([...hechos(una.registro ?? [])].some(([i, h]) => !iguales(h, tiene.get(i)))) r.push('Faltan cosas en el registro.')
  const estan = new Set((otra.encuestas ?? []).map(e => e.id)); if ((una.encuestas ?? []).some(e => !estan.has(e.id))) r.push('Faltan encuestas del barómetro.')
  const vetadas = new Set((otra.vetos ?? []).map(v => v.n)); for (const v of una.vetos ?? []) if (!vetadas.has(v.n)) r.push(`Falta el veto del número ${v.n}.`)
  if (!conserva && !iguales(llenos(una.hoy), llenos(otra.hoy))) r.push('Cambian los topes de hoy.')
  return r
}
// Lo que las tablas no admitirían, dicho de forma que se pueda arreglar
export function revisa({ n, gente, hoy, listos = {}, ideas = [], candidaturas = [], registro, vetos, concursos, embajadas = [], estrenos = [], postales = [], encuestas, ...mas }) {
  const r = Object.keys(mas).map(c => `La lista tiene «${c}», que no sé qué es.`), arrobas = new Map(), numeros = new Map(), deQuien = new Map()
  const repetida = (m, k, a, dice) => { const otra = m.get(k); if (otra === undefined) m.set(k, a); else if (otra !== a || m !== deQuien) r.push(dice(otra)) }
  for (const g of gente) {
    repetida(arrobas, id(g.a), g.a, () => `@${g.a} está dos veces.`); repetida(numeros, g.n, g.a, o => `@${g.a} y @${o} tienen el número ${g.n}.`)
    for (const c of Object.keys(g)) if (!CAMPOS[c]) r.push(`@${g.a} tiene «${c}», que no sé qué es.`)
    if (!/^[0-9a-f]{32}$/.test(g.c)) r.push(`A @${g.a} le falta la clave de su enlace.`)
    if (g.n > n) r.push(`@${g.a} tiene el número ${g.n}, y el último dado es ${n}.`)
  }
  for (const [a, l] of [...gente.map(g => [g.a, g.k ? [g.k, ...(g.o ?? [])] : []]), ...Object.entries(listos)]) for (const [cargo] of l) repetida(deQuien, asunto(cargo), id(a), o => `«${cargo}», de @${a}, se encarga de lo mismo que uno de @${o}.`)
  for (const i of ideas) for (const a of [i.a, ...i.f.map(([de]) => de)]) if (!arrobas.has(id(a))) r.push(`La idea ${i.id} es de @${a} o lleva su firma, y no está en la lista.`)
  for (const c of candidaturas) for (const a of [c.a, ...c.v.map(([de]) => de)]) if (!arrobas.has(id(a))) r.push(`La candidatura ${c.id} es de @${a} o lleva su voto, y no está en la lista.`)
  for (const x of embajadas) for (const a of [x.a, ...x.f.map(([de]) => de)]) if (a && !arrobas.has(a)) r.push(`La embajada ${x.e} la abrió o la llevó @${a}, que no está en la lista.`)
  for (const x of estrenos) if (x.a && !arrobas.has(x.a)) r.push(`La provincia ${x.p} la estrenó @${x.a}, que no está en la lista.`)
  for (const x of postales) for (const a of [x.a, x.b]) if (!arrobas.has(a)) r.push(`Una postal es de @${a} o para @${a}, que no está en la lista.`)
  return r
}

// ---------- En Vercel Blob, en el almacén privado donde están las fotos
export async function trae(nombre) {
  const r = await get(nombre, { access: 'private', useCache: false, abortSignal: AbortSignal.timeout(10_000) }); if (!r) throw firme(`No está ${nombre}.`)
  return { lista: await new Response(r.stream).json() }
}
const deja = async (nombre, lista) => {
  await put(nombre, JSON.stringify(lista), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, abortSignal: AbortSignal.timeout(20_000) })
  if (!iguales((await trae(nombre)).lista, lista)) throw new Error(`${nombre} no se ha guardado bien`)
}
export async function copias() { const r = []; let cursor, mas = true; while (mas) { const p = await list({ prefix: CARPETA, cursor, abortSignal: AbortSignal.timeout(10_000) }); r.push(...p.blobs); cursor = p.cursor; mas = p.hasMore } return r.sort((a, b) => a.uploadedAt - b.uploadedAt) }

// La copia del día. No lleva los topes, para no guardar resúmenes de IP con su sal más de un día. Las de hace más de dos semanas se borran, para que quien se quita de la lista desaparezca también de ellas. También se borra entonces quién había firmado lo que se retiró. Con nombre no se borra nada: es la de antes de restaurar, y podría llevarse la que se va a usar
export async function guarda(como) {
  const lista = { ...await vuelca(), hoy: SIN_HOY }, nombre = `${CARPETA}${como ?? `lista-${new Date().toISOString().slice(0, 10)}`}.json`; if (!lista.gente.length) throw firme('La lista está vacía. No se guarda, para no tapar una copia buena.')
  await deja(nombre, lista)
  const viejas = como ? [] : (await copias()).filter(c => Date.now() - c.uploadedAt > DIAS * 864e5); if (viejas.length) await del(viejas.map(c => c.pathname))
  if (!como) await base.cambia(sql => sql`delete from republica.firmas_retiradas where registro in (select id from republica.registro where cuando < now() - ${DIAS} * interval '1 day')`)
  return { nombre, personas: lista.gente.length, borradas: viejas.length }
}
const ahora = () => new Date().toISOString().replace(/[:.]/g, '-')
export const esDeNoche = nombre => /\/lista-\d{4}-\d\d-\d\d\.json$/.test(nombre)
// La que se hace desde /administracion. Va con la hora, para no tapar la de esa noche: si se hace porque algo ha ido mal, la buena es aquella
export const guardaAMano = () => guarda(`a-mano-${ahora()}`)
// Pone las tablas como estaban en una copia. Antes guarda cómo están ahora, por si hay que deshacerlo
export async function restaura(nombre) { const { lista } = await trae(nombre), antes = (await vuelca()).gente.length ? (await guarda(`antes-de-restaurar-${ahora()}`)).nombre : null; return { personas: await mete(lista, true), antes } }
