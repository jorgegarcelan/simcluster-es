// La lista de espera: la única puerta a las tablas de Postgres, junto con ideas.js y concursos.js, que pasan por aquí para cambiar algo. Qué guarda cada una está en db/migraciones
import { createHash, randomBytes } from 'node:crypto'
import { del } from '@vercel/blob'
import { PROVINCIAS } from '../comun/provincias.js'
import * as base from './base.js'
import { asunto } from './cargo.js'

// Al día, desde una misma conexión y entre todo el mundo. Todo esto cuesta dinero: lo que más, buscar tuits; lo que menos, el cargo de un enlace
const TOPES = { altas: [20, Infinity], busca: [10, 100], cargos: [20, 1000], entradas: [30, 1000], ideas: [10, 300], firmas: [300, Infinity], candidaturas: [20, 500], votos: [300, Infinity] }
const CAMBIOS = 3 // veces que cada persona puede cambiar de cargo pegando otro tuit
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 32)

export const arroba = v => { // vale también el enlace de su perfil
  const a = String(v ?? '').trim().replace(/^(https?:\/\/)?((www|mobile)\.)?(x|twitter)\.com\//i, '').replace(/^@+/, '').replace(/[/?#].*$/, '')
  return /^\w{1,15}$/.test(a) ? a : null
}

export const provincia = v => typeof v === 'string' && Object.hasOwn(PROVINCIAS, v) ? v : null

// ---------- Cada persona, con las letras que se usan aquí, en las copias y en lista.mjs
// a: arroba; n: número; t: cuándo se apuntó; c: el resumen de la clave con la que se apuntó; k: el cargo, [cuál, por qué]; o: las otras propuestas; v: las veces que ha pegado otro tuit; b: si ya se han buscado los suyos; p: la provincia que ha elegido, por su código; px: la que pone en su perfil de X, hasta que elija; j: si ha demostrado que la cuenta es suya, 1 si entró con X o el número del tuit con el que selló el DNIA, que es como se hacía antes; s: los navegadores donde ha entrado; x: si se ha quitado del mapa
export const persona = f => ({
  a: f.arroba, n: f.numero, ...(f.alta && { t: new Date(f.alta).toISOString() }), c: f.clave,
  ...(f.cargos.length && { k: f.cargos[0], o: f.cargos.slice(1) }), ...(f.cambios && { v: f.cambios }), ...(f.buscada && { b: 1 }),
  ...(f.provincia && { p: f.provincia }), ...(f.provincia_x && { px: f.provincia_x }), ...(f.sello && { j: f.sello === 'x' ? 1 : f.sello, s: f.sesiones }), ...(!f.en_mapa && { x: 1 }),
})
const id = a => a.toLowerCase(), hoy = () => new Date().toISOString().slice(0, 10)
const suya = async (sql, a) => { const [f] = await sql`select * from espera.gente where id = ${id(a)}`; return f && persona(f) }
export const todas = async () => (await base.lee(sql => sql`select * from espera.gente order by numero`)).map(persona)

// Todo lo que cambia algo pasa por aquí. f recibe a esa persona, si está en la lista, y mientras dura nadie más la cambia. Con la lista cerrada se puede mirar, pero no cambiar nada:
// quien la cierra espera a que acaben los cambios a medias, y para eso es el «for key share». Cada consulta es un viaje a la base, así que se piden las menos posibles
const cerrada = () => Object.assign(new Error('La lista está cerrada'), { firme: true })
const cambia = (a, f) => base.cambia(async sql => {
  const [e] = await sql`select abierta, (select sal from espera.dias where dia = ${hoy()}::date) as sal, (select 1 from espera.personas where id = ${a ? id(a) : ''} for update) as esta from espera.estado for key share`
  if (!e.abierta) throw cerrada()
  return f(sql, e.esta && await suya(sql, a), e.sal)
})

// Lleva la cuenta del día de una conexión. La IP no se guarda: solo su hash con una sal que cambia cada día. En la conexión «*» va la cuenta de todo el mundo
export async function cabe(sql, sal, que, ip) {
  const [una, total] = TOPES[que], hay = total !== Infinity, dia = hoy()
  if (!sal) { await sql`delete from espera.dias where dia < ${dia}::date`; [{ sal }] = await sql`insert into espera.dias (dia, sal) values (${dia}::date, ${randomBytes(16).toString('hex')}) on conflict (dia) do update set dia = excluded.dia returning sal` }
  const [r] = await sql`with suya as (insert into espera.topes (dia, que, conexion, veces) values (${dia}::date, ${que}, ${hash(sal + ip)}, 1) on conflict (dia, que, conexion) do update set veces = topes.veces + 1 where topes.veces < ${una} returning 1),
    todas as (insert into espera.topes (dia, que, conexion, veces) select ${dia}::date, ${que}, '*', 1 from suya where ${hay} on conflict (dia, que, conexion) do update set veces = topes.veces + 1 where topes.veces < ${hay ? total : 0} returning 1)
    select exists (select from suya) and (not ${hay} or exists (select from todas)) as cabe`
  return r.cabe
}

// clave: la de la sesión del navegador, que la guarda en una cookie. Con ella se le reconoce al volver. Si tenía cargos preparados, se los queda
const alta = async (sql, a, clave, conX) => (await sql`with e as (update espera.estado set ultimo = ultimo + 1 returning ultimo),
  p as (insert into espera.personas (arroba, numero, alta, clave, sello) select ${a}, ultimo, ${new Date().toISOString()}::timestamptz, ${hash(clave)}, case when ${conX} then 'x' end from e returning numero),
  s as (insert into espera.sesiones (persona, clave, orden) select ${id(a)}, ${hash(clave)}, 1 where ${conX}),
  c as (insert into espera.cargos (de, orden, cargo, porque, asunto) select de, orden, cargo, porque, asunto from espera.cargos where de = ${id(a)} and preparado)
  select numero from p`)[0].numero
// Hasta que entra con X, es de quien la apuntó. Después, solo de los navegadores donde ha entrado
const esSuya = (g, clave) => typeof clave === 'string' && (g.j ? g.s.includes(hash(clave)) : g.c === hash(clave))
// X ha dicho que la cuenta es suya. Si no estaba en la lista, se apunta; si la había apuntado otra persona, esa persona la pierde. Valen cinco navegadores: de los que hubiera se quedan los cuatro últimos
export const entra = (a, ip, clave) => cambia(a, async (sql, g, sal) => {
  if (!g) return ip && !await cabe(sql, sal, 'altas', ip) ? { igual: true, tope: true } : { a, n: await alta(sql, a, clave, true) }
  if (g.j && esSuya(g, clave)) return { igual: true, a: g.a, n: g.n }
  await sql`with p as (update espera.personas set sello = 'x' where id = ${id(a)} and sello is null),
    v as (delete from espera.sesiones where persona = ${id(a)} and clave in (select clave from espera.sesiones where persona = ${id(a)} order by orden desc offset 4))
    insert into espera.sesiones (persona, clave, orden) select ${id(a)}, ${hash(clave)}, coalesce(max(orden), 0) + 1 from espera.sesiones where persona = ${id(a)}`
  return { a: g.a, n: g.n }
})
// Al cerrar la sesión se libera el sitio de ese navegador. Si no, cerrar y volver a entrar acabaría echando a los demás, y volver a entrar cuesta dinero
export const cierra = (a, clave) => toca(a, clave, async (sql, g) => { if (!g.j) return { igual: true }; await sql`delete from espera.sesiones where persona = ${id(a)} and clave = ${hash(clave)}`; return {} })
const gasta = (que, ip) => cambia(null, async (sql, _, sal) => await cabe(sql, sal, que, ip) ? { bien: true } : { igual: true, bien: false })
export const turnoEntra = ip => gasta('entradas', ip)
// A mano, sin pasar por X. Solo desde lista.mjs
export const apunta = (a, clave = randomBytes(16).toString('hex')) => cambia(a, async (sql, ya) => ya ? { igual: true, ya: true, a: ya.a, n: ya.n } : { a, n: await alta(sql, a, clave, false), clave })

// ---------- Los cargos. Nadie lleva el de otra persona, ni con otro puesto delante
// Lo que ve cada cual de lo suyo. sitio: si le falta la provincia; otro: si hay más propuestas; quedan: cuántas veces puede pegar otro tuit; busca: si aún no se han buscado los suyos
const vive = g => g.p ?? g.px
// Su enlace para compartir. El código sale de la clave, para que no baste con saber la arroba; v cambia con el cargo, la provincia y el sello, para que X no enseñe la tarjeta vieja
const codigo = g => hash(`ver:${g.c}`).slice(0, 8)
export const ver = g => `/u/${g.a}-${codigo(g)}?v=${hash(`${g.k?.[0] ?? ''}|${vive(g) ?? ''}|3${g.j ? '|j' : ''}`).slice(0, 4)}`
export async function compartida(u) { // u: arroba-código
  const [, a, c] = /^(\w{1,15})-([0-9a-f]{8})$/.exec(u) ?? []; if (!a) return null
  const g = await base.lee(sql => suya(sql, a)); return g && codigo(g) === c ? { a: g.a, n: g.n, t: g.t, k: g.k, p: vive(g), j: !!g.j, ver: ver(g) } : null
}
const vista = g => ({ k: g.k, p: vive(g), m: !g.x, j: !!g.j, sitio: !g.p, ver: ver(g), otro: !!g.o?.length, quedan: CAMBIOS - (g.v ?? 0), busca: !g.k && !g.b })
// Lo que se cambia desde la página pasa por aquí: solo toca lo suyo
export const toca = (a, clave, f) => cambia(a, (sql, g, sal) => g && (clave === null || esSuya(g, clave)) ? f(sql, g, sal) : { igual: true, fuera: true })
// Con la lista cerrada no se dice que alguien no está: puede que falte por copiar, y al saberlo la web le cerraría la sesión
export const busca = (a, clave) => base.lee(async sql => {
  const g = await suya(sql, a); if (g && esSuya(g, clave)) return { a: g.a, n: g.n, t: g.t, ...vista(g) }
  const [{ abierta }] = await sql`select abierta from espera.estado`; if (!abierta) throw cerrada(); return null
})
export const turno = ip => gasta('cargos', ip)
export const turnoBusca = (a, clave, ip) => toca(a, clave, async (sql, g, sal) => { if (!vista(g).busca || !await cabe(sql, sal, 'busca', ip)) return { igual: true, bien: false }; await sql`update espera.personas set buscada = true where id = ${id(a)}`; return { bien: true } }) // una vez por persona, salga o no

// Pone cargos detrás de los que ya tuviera. Los que son de otra persona no entran: no los deja pasar la base, ni aunque se pidan a la vez. Devuelve los que han entrado
const pone = async (sql, a, cargos, preparado = false) => (await sql`insert into espera.cargos (de, preparado, orden, cargo, porque, asunto)
  select ${id(a)}, ${preparado}, i + (select coalesce(max(orden), 0) from espera.cargos where de = ${id(a)} and preparado = ${preparado}), c->>0, c->>1, c->>2 from jsonb_array_elements(${JSON.stringify(cargos.map(([k, q]) => [k, q, asunto(k)]))}::jsonb) with ordinality x (c, i)
  on conflict do nothing returning orden, cargo, porque`).sort((x, y) => x.orden - y.orden)
export const nombra = (a, propuestas, clave) => toca(a, clave, async (sql, g) => {
  if (g.k && vista(g).quedan < 1) return { igual: true, ...vista(g) }
  const dados = new Set(g.k && [asunto(g.k[0])]), libres = await pone(sql, a, propuestas.filter(p => { const de = asunto(p[0]); return !dados.has(de) && dados.add(de) })); if (!libres.length) return { igual: true, ninguno: true }
  const v = (g.v ?? 0) + (g.k ? 1 : 0), [k, ...o] = libres.map(l => [l.cargo, l.porque])
  await sql`with v as (delete from espera.cargos where persona = ${id(a)} and orden < ${libres[0].orden}) update espera.personas set cambios = ${v} where id = ${id(a)}`; return vista({ ...g, k, o, v })
})
// El que lleva pasa a ser el último
export const rota = (a, clave) => toca(a, clave, async (sql, g) => {
  if (!g.o?.length) return { igual: true, ...vista(g) }
  await sql`update espera.cargos c set orden = hasta + 1 from (select min(orden) as desde, max(orden) as hasta from espera.cargos where persona = ${id(a)}) m where persona = ${id(a)} and orden = desde`; const [k, ...o] = g.o; return vista({ ...g, k, o: [...o, g.k] })
})
// La provincia: desde la página, con su clave; desde lista.mjs, sin ella (clave === null). campo: px es la de su perfil de X
export const situa = (a, clave, prov, campo = 'p') => toca(a, clave, async (sql, g) => {
  await (campo === 'px' ? sql`update espera.personas set provincia_x = ${prov} where id = ${id(a)}` : sql`update espera.personas set provincia = ${prov} where id = ${id(a)}`); return { a: g.a, ...vista({ ...g, [campo]: prov }) }
})
export const muestra = (a, clave, si) => toca(a, clave, async (sql, g) => { await sql`update espera.personas set en_mapa = ${!!si} where id = ${id(a)}`; return { a: g.a, ...vista({ ...g, x: !si }) } })
export const enMapa = async () => (await todas()).filter(g => !g.x).map(g => ({ a: g.a, p: vive(g), k: g.k?.[0], ver: ver(g), ...(g.j && { j: true }) })) // j: ha entrado con X, y por eso firma la Constitución
// Uno a mano, a quien ya está en la lista. Solo desde lista.mjs.
export const pon = (a, k) => toca(a, null, async (sql, g) => {
  const [otra] = await sql`select coalesce(p.arroba, c.de) as a from espera.cargos c left join espera.personas p on p.id = c.de where c.asunto = ${asunto(k[0])} and c.de <> ${id(a)}`; if (otra) return { igual: true, otra: otra.a }
  await sql`delete from espera.cargos where persona = ${id(a)}`; await pone(sql, a, [k]); return { a: g.a }
})
// Los que ya están preparados: [[arroba, propuestas]…]. A quien ya tenga cargo no se le cambia, y lo que ya lleve otra persona se salta. Solo desde lista.mjs.
export const prepara = filas => cambia(null, async sql => {
  await sql`lock table espera.cargos in share row exclusive mode` // para que nadie se quede con uno mientras se reparten
  const gente = (await sql`select * from espera.gente order by numero`).map(persona), dados = new Map(gente.flatMap(g => [g.k, ...(g.o ?? [])].filter(Boolean).map(k => [asunto(k[0]), id(g.a)]))), saltadas = [], listos = {}
  for (const [a, propuestas] of filas) {
    const suyas = propuestas.filter(k => { const de = asunto(k[0]), otra = dados.get(de); if (otra && otra !== id(a)) saltadas.push(`${k[0]} (@${a})`); if (!otra) dados.set(de, id(a)); return !otra || otra === id(a) }); if (suyas.length) listos[id(a)] = suyas
  }
  await sql`delete from espera.cargos where preparado`; for (const [a, suyas] of Object.entries(listos)) await pone(sql, a, suyas, true)
  const nuevos = gente.filter(g => !g.k && listos[id(g.a)]); for (const g of nuevos) await pone(sql, g.a, listos[id(g.a)])
  return { listos: Object.keys(listos).length, nuevos: nuevos.map(g => g.a), saltadas }
})

// Con su clave, desde la página. Sin ella (clave === null), solo desde lista.mjs.
export const quita = async (a, clave) => { const r = await borra(a, clave); if (r.quitada) await del(`foto-${id(a)}`, { abortSignal: AbortSignal.timeout(5000) }).catch(() => {}); return r }
const borra = async (a, clave) => { const r = await toca(a, clave, async sql => { await sql`delete from espera.personas where id = ${id(a)}`; return { quitada: true } }); return r.fuera ? { igual: true, quitada: false } : r }
