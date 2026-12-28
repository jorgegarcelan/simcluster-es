// Las copias de la lista, y llevarla de un sitio a otro. Una copia es la lista entera en un JSON, con la misma forma que tenía cuando era un solo fichero de Vercel Blob:
//   n: el último número dado; gente: las personas, como las explica lista.js; listos: los cargos preparados, por arroba en minúsculas; hoy: los topes del día, { dia, sal, altas: { conexión: veces }, busca, cargos, entradas… }; ideas: [{ id, a: de quién, e: etapa, x: texto, t: cuándo, f: [[quién firma, cuándo]…] }], que falta en las copias de antes de que las hubiera; candidaturas: [{ id, c: concurso, a: de quién, x: texto, q: por qué, t: cuándo, v: [[quién la vota, cuándo]…] }], lo mismo
// Por eso sirve igual para guardar cada noche, para traer la lista de Blob y para volver a ella
import { del, get, list, put } from '@vercel/blob'
import * as base from './base.js'
import { asunto } from './cargo.js'
import { persona } from './lista.js'

export const LISTA = 'lista.json' // donde estaba todo antes de la base de datos
const CARPETA = 'copias/', DIAS = 14, SIN_HOY = { dia: '', sal: '', altas: {} }
const id = a => a.toLowerCase(), firme = (mensaje, mas) => Object.assign(new Error(mensaje), { firme: true, ...mas })

// ---------- De las tablas a un JSON, en una sola consulta para que todo sea del mismo momento
async function saca(sql) {
  const [f] = await sql`select (select ultimo from espera.estado) as n,
    (select coalesce(jsonb_agg(g order by numero), '[]') from espera.gente g) as gente,
    (select coalesce(jsonb_object_agg(de, suyos), '{}') from (select de, jsonb_agg(jsonb_build_array(cargo, porque) order by orden) as suyos from espera.cargos where preparado group by de) c) as listos,
    (select jsonb_build_object('dia', dia, 'sal', sal) from espera.dias order by dia desc limit 1) as dia,
    (select coalesce(jsonb_object_agg(que, veces), '{}') from (select que, jsonb_object_agg(conexion, veces) as veces from espera.topes where dia = (select max(dia) from espera.dias) and conexion <> '*' group by que) t) as topes,
    (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'a', i.de, 'e', i.etapa, 'x', i.texto, 't', i.cuando, 'f', (select coalesce(jsonb_agg(jsonb_build_array(f.de, f.cuando) order by f.cuando, f.de), '[]') from espera.firmas f where f.idea = i.id)) order by i.cuando, i.id), '[]') from espera.ideas i) as ideas,
    (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'c', c.concurso, 'a', c.de, 'x', c.texto, 'q', c.porque, 't', c.cuando, 'v', (select coalesce(jsonb_agg(jsonb_build_array(v.de, v.cuando) order by v.cuando, v.de), '[]') from espera.votos v where v.concurso = c.concurso and v.candidatura = c.id)) order by c.cuando, c.id), '[]') from espera.candidaturas c) as candidaturas`
  return { n: f.n, gente: f.gente.map(persona), hoy: { ...SIN_HOY, ...f.dia, ...f.topes }, listos: f.listos, ideas: f.ideas, candidaturas: f.candidaturas }
}
export const vuelca = () => base.lee(saca)

// Las ideas o las candidaturas de quien está en la lista, y en ellas, solo sus firmas o sus votos. c: el campo donde van
const deQuienEsta = (gente, l, c) => { const esta = new Set(gente.map(g => id(g.a))); return l.filter(i => esta.has(i.a)).map(i => ({ ...i, [c]: i[c].filter(([de]) => esta.has(de)) })) }
// Si se vuelve a la web anterior, que no sabe de ideas ni de concursos, quien se quite deja ahí las suyas
export const sinQuienSeHaIdo = l => ({ ...l, ...(l.ideas && { ideas: deQuienEsta(l.gente, l.ideas, 'f') }), ...(l.candidaturas && { candidaturas: deQuienEsta(l.gente, l.candidaturas, 'v') }) })

// ---------- De un JSON a las tablas. Quita lo que haya, así que solo se puede con la lista cerrada. Si algo no queda igual, no se cambia nada
// conserva: al restaurar una copia, los números que se hayan dado después no se vuelven a dar, y los topes del día siguen contando
export const mete = (lista, conserva) => base.cambia(async sql => {
  const [{ abierta, ultimo }] = await sql`select abierta, ultimo from espera.estado for update`; if (abierta) throw firme('La lista está abierta. Ciérrala antes, o se perderá quien se apunte mientras tanto.')
  const mal = revisa(lista); if (mal.length) throw firme('Esa lista no se puede meter en las tablas.', { mal })
  const json = filas => JSON.stringify(filas), cargos = (de, preparado, l) => l.map(([cargo, porque], i) => ({ de: id(de), preparado, orden: i + 1, cargo, porque, asunto: asunto(cargo) }))
  // Al quitar a la gente se van sus ideas y sus candidaturas. Si la copia es de antes de que las hubiera, se vuelven a poner las que hay de quien siga estando
  const hay = lista.ideas && lista.candidaturas ? {} : await saca(sql)
  const ideas = lista.ideas ?? deQuienEsta(lista.gente, hay.ideas, 'f'), candidaturas = lista.candidaturas ?? deQuienEsta(lista.gente, hay.candidaturas, 'v')
  await sql`delete from espera.personas`; await sql`delete from espera.cargos`
  await sql`insert into espera.personas (arroba, numero, alta, clave, sello, provincia, provincia_x, en_mapa, buscada, cambios)
    select * from jsonb_to_recordset(${json(lista.gente.map(g => ({ arroba: g.a, numero: g.n, alta: g.t, clave: g.c, sello: g.j ? g.j === 1 ? 'x' : String(g.j) : null, provincia: g.p, provincia_x: g.px, en_mapa: !g.x, buscada: !!g.b, cambios: g.v ?? 0 })))}::jsonb)
    as x (arroba text, numero int, alta timestamptz, clave text, sello text, provincia text, provincia_x text, en_mapa boolean, buscada boolean, cambios int)`
  await sql`insert into espera.sesiones (persona, clave, orden) select * from jsonb_to_recordset(${json(lista.gente.flatMap(g => (g.s ?? []).map((clave, i) => ({ persona: id(g.a), clave, orden: i + 1 }))))}::jsonb) as x (persona text, clave text, orden int)`
  await sql`insert into espera.cargos (de, preparado, orden, cargo, porque, asunto)
    select * from jsonb_to_recordset(${json([...lista.gente.flatMap(g => cargos(g.a, false, g.k ? [g.k, ...(g.o ?? [])] : [])), ...Object.entries(lista.listos ?? {}).flatMap(([a, l]) => cargos(a, true, l))])}::jsonb)
    as x (de text, preparado boolean, orden int, cargo text, porque text, asunto text)`
  await sql`insert into espera.ideas (id, de, etapa, texto, cuando) select * from jsonb_to_recordset(${json(ideas)}::jsonb) as x (id text, a text, e text, x text, t timestamptz)`
  await sql`insert into espera.firmas (idea, de, cuando) select * from jsonb_to_recordset(${json(ideas.flatMap(i => i.f.map(([de, cuando]) => ({ idea: i.id, de, cuando }))))}::jsonb) as x (idea text, de text, cuando timestamptz)`
  await sql`insert into espera.candidaturas (id, concurso, de, texto, porque, cuando) select * from jsonb_to_recordset(${json(candidaturas)}::jsonb) as x (id text, c text, a text, x text, q text, t timestamptz)`
  await sql`insert into espera.votos (concurso, candidatura, de, cuando) select * from jsonb_to_recordset(${json(candidaturas.flatMap(c => c.v.map(([de, cuando]) => ({ concurso: c.c, candidatura: c.id, de, cuando }))))}::jsonb) as x (concurso text, candidatura text, de text, cuando timestamptz)`
  if (!conserva) {
    const { dia, sal, ...topes } = lista.hoy; await sql`delete from espera.dias`
    if (dia) await sql`insert into espera.dias (dia, sal) values (${dia}::date, ${sal})`
    if (dia) await sql`with t as (select * from jsonb_to_recordset(${json(Object.entries(topes).flatMap(([que, l]) => Object.entries(l).map(([conexion, veces]) => ({ que, conexion, veces }))))}::jsonb) as x (que text, conexion text, veces int))
      insert into espera.topes (dia, que, conexion, veces) select ${dia}::date, * from (select * from t union all select que, '*', sum(veces) from t group by que) x`
  }
  await sql`update espera.estado set ultimo = ${conserva ? Math.max(ultimo, lista.n) : lista.n}`
  const faltas = compara({ ...lista, ideas, candidaturas }, await saca(sql), { conserva }); if (faltas.length) throw firme('No ha quedado igual, y no se ha cambiado nada.', { mal: faltas })
  return lista.gente.length
})
export const abre = si => base.cambia(async sql => { await sql`select 1 from espera.estado for update`; await sql`update espera.estado set abierta = ${si}` }) // el «for update» espera a que acaben los cambios a medias

// ---------- Comparar dos listas, persona a persona
const CAMPOS = { a: 'la arroba', n: 'el número', t: 'la fecha', c: 'la clave de su enlace', k: 'el cargo', o: 'las otras propuestas', v: 'las veces que ha cambiado de cargo', b: 'si se han buscado sus tuits', p: 'la provincia', px: 'la provincia de su perfil', j: 'el sello', s: 'las sesiones', x: 'si sale en el mapa' }
// Que falte un campo es lo mismo que tenerlo vacío, y las fechas se comparan por el momento que dicen
const valor = (g, c) => JSON.stringify(c === 't' && g.t ? +new Date(g.t) : Array.isArray(g[c]) && !g[c].length ? null : g[c] || null)
const iguales = (x, y) => JSON.stringify(ordena(x)) === JSON.stringify(ordena(y)), ordena = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, ordena(o[k])])) : o
const llenos = (o = {}) => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'object' ? Object.keys(v).length : v))
const porMomento = (l, c) => l.map(i => ({ ...i, t: +new Date(i.t), [c]: i[c].map(([de, t]) => [de, +new Date(t)]) })).sort((x, y) => x.id < y.id ? -1 : 1)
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
  if (!conserva && !iguales(llenos(una.hoy), llenos(otra.hoy))) r.push('Cambian los topes de hoy.')
  return r
}
// Lo que las tablas no admitirían, dicho de forma que se pueda arreglar
export function revisa({ n, gente, hoy, listos = {}, ideas = [], candidaturas = [], ...mas }) {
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
  return r
}

// ---------- En Vercel Blob, en el almacén privado donde están las fotos
export async function trae(nombre) {
  const r = await get(nombre, { access: 'private', useCache: false, abortSignal: AbortSignal.timeout(10_000) }); if (!r) throw firme(`No está ${nombre}.`)
  return { lista: await new Response(r.stream).json(), etag: r.blob.etag.replace(/^W\//, '') } // desde 1 KB llega comprimido y con la etiqueta débil (W/"…"), que al guardar no vale
}
const deja = async (nombre, lista, mas) => {
  await put(nombre, JSON.stringify(lista), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, abortSignal: AbortSignal.timeout(20_000), ...mas })
  if (!iguales((await trae(nombre)).lista, lista)) throw new Error(`${nombre} no se ha guardado bien`)
}
export async function copias() { const r = []; let cursor, mas = true; while (mas) { const p = await list({ prefix: CARPETA, cursor }); r.push(...p.blobs); cursor = p.cursor; mas = p.hasMore } return r.sort((a, b) => a.uploadedAt - b.uploadedAt) }

// La copia del día. No lleva los topes, para no guardar resúmenes de IP con su sal más de un día. Las de hace más de dos semanas se borran, para que quien se quita de la lista desaparezca también de ellas. Con nombre no se borra ninguna: es la de antes de restaurar, y podría llevarse la que se va a usar
export async function guarda(como) {
  const lista = { ...await vuelca(), hoy: SIN_HOY }, nombre = `${CARPETA}${como ?? `lista-${new Date().toISOString().slice(0, 10)}`}.json`; if (!lista.gente.length) throw firme('La lista está vacía. No se guarda, para no tapar una copia buena.')
  await deja(nombre, lista)
  const viejas = como ? [] : (await copias()).filter(c => Date.now() - c.uploadedAt > DIAS * 864e5); if (viejas.length) await del(viejas.map(c => c.pathname))
  return { nombre, personas: lista.gente.length, borradas: viejas.length }
}
const ahora = () => new Date().toISOString().replace(/[:.]/g, '-')
// Pone las tablas como estaban en una copia. Antes guarda cómo están ahora, por si hay que deshacerlo
export async function restaura(nombre) { const { lista } = await trae(nombre), antes = (await vuelca()).gente.length ? (await guarda(`antes-de-restaurar-${ahora()}`)).nombre : null; return { personas: await mete(lista, true), antes } }

// La marcha atrás: deja lista.json como están las tablas, para poder volver a la versión de la web que lo usaba. Lo que hubiera se guarda en copias/, y si ya se había borrado, se hace de nuevo
export async function vuelve() {
  const [{ abierta }] = await base.lee(sql => sql`select abierta from espera.estado`); if (abierta) throw firme('La lista está abierta. Ciérrala antes, o se perderá quien se apunte mientras tanto.')
  const lista = await vuelca(), vieja = await trae(LISTA).catch(e => { if (e.firme) return null; throw e }), antes = vieja && `${CARPETA}${LISTA.replace('.json', '')}-de-antes-${ahora()}.json`
  if (vieja) await deja(antes, { ...vieja.lista, hoy: SIN_HOY }); await deja(LISTA, lista, vieja ? { ifMatch: vieja.etag } : { allowOverwrite: false }); return { personas: lista.gente.length, antes }
}
// Borra lista.json, donde sigue quien se haya quitado después de pasar a las tablas. Con la lista cerrada no, porque la web puede haber vuelto a la versión que lo usa
export async function borra() {
  const { lista } = await trae(LISTA), [{ abierta, ultimo }] = await base.lee(sql => sql`select abierta, ultimo from espera.estado`), { gente } = await vuelca(), deQuien = new Map(gente.map(g => [g.n, id(g.a)]))
  if (!abierta) throw firme('La lista está cerrada, y puede que la web esté usando la de Blob. No se borra.')
  if (!gente.length) throw firme('En las tablas no hay nadie. No se borra.')
  // Los números no se repiten: si el de alguien de Blob es ahora de otra persona, o aún no se ha dado, es que no llegó a las tablas. Si solo falta, es que se ha quitado
  const mal = lista.gente.filter(g => g.n > ultimo || (deQuien.get(g.n) ?? id(g.a)) !== id(g.a)).map(g => `@${g.a}, el número ${g.n}.`); if (mal.length) throw firme('Hay gente en Blob que no llegó a pasar a las tablas. No se borra.', { mal })
  if (!(await copias()).some(c => /\/lista-\d{4}-\d\d-\d\d\.json$/.test(c.pathname) && Date.now() - c.uploadedAt < 2 * 864e5)) throw firme('No hay ninguna copia de las tablas de hace menos de dos días. Haz una antes con «npm run base -- guarda».')
  await del(LISTA); if (await trae(LISTA).catch(e => { if (e.firme) return null; throw e })) throw new Error(`${LISTA} no se ha borrado`)
  return { personas: lista.gente.length, quedan: gente.length }
}
