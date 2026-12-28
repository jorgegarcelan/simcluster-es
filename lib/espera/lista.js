// La lista de espera: un solo JSON privado en Vercel Blob. Cada cambio lee, modifica y guarda solo si nadie lo ha tocado entre medias.
import { createHash, randomBytes } from 'node:crypto'
import { BlobPreconditionFailedError, del, get, put } from '@vercel/blob'
import { PROVINCIAS } from '../comun/provincias.js'
import { asunto } from './cargo.js'

const FICHERO = process.env.LISTA_FICHERO ?? 'lista.json'
// Al día, desde una misma conexión y entre todo el mundo. Una búsqueda de tuits cuesta unos 0,06 $; un cargo de un enlace, unos 0,003 $, y entrar con X, 0,01 $
const TOPES = { altas: [20, Infinity], busca: [10, 100], cargos: [20, 1000], entradas: [30, 1000] }
const CAMBIOS = 3 // veces que cada persona puede cambiar de cargo pegando otro tuit
// n: el último número dado. No se reutilizan. En gente, k es el cargo, [cuál, por qué]; o, las otras propuestas; v, las veces que ha pegado otro tuit; b, si ya se han buscado los suyos; p, la provincia que ha elegido, por su código; px, la que pone en su perfil de X, hasta que elija; j, si ha demostrado que la cuenta es suya: 1 si entró con X, o el número del tuit con el que selló el DNIA, que es como se hacía antes; s, los navegadores donde ha entrado; x, si se ha quitado del mapa. listos: las propuestas preparadas antes, por arroba en minúsculas
const VACIA = { n: 0, gente: [], hoy: { dia: '', sal: '', altas: {} }, listos: {} }
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 32)

export const arroba = v => { // vale también el enlace de su perfil, como en el juego
  const a = String(v ?? '').trim().replace(/^(https?:\/\/)?((www|mobile)\.)?(x|twitter)\.com\//i, '').replace(/^@+/, '').replace(/[/?#].*$/, '')
  return /^\w{1,15}$/.test(a) ? a : null
}

export const provincia = v => typeof v === 'string' && Object.hasOwn(PROVINCIAS, v) ? v : null

// A veces el almacén no contesta, y sin un límite se quedarían esperando esta visita y las que vengan detrás
async function lee() {
  for (let i = 0; ; i++) try {
    const r = await get(FICHERO, { access: 'private', useCache: false, abortSignal: AbortSignal.timeout(5000) })
    // Desde 1 KB llega comprimido y con la etiqueta débil (W/"…"), que al guardar no vale
    return r ? { etag: r.blob.etag.replace(/^W\//, ''), lista: await new Response(r.stream).json() } : { lista: structuredClone(VACIA) }
  } catch (e) { if (i === 2) throw e; console.error('La lista no se deja leer:', e.message) }
}

async function guarda(cambios) {
  for (let i = 0; ; i++) {
    const { etag, lista } = await lee(), r = cambios.map(f => f(lista))
    if (r.every(x => x.igual)) return r
    try {
      await put(FICHERO, JSON.stringify(lista), { access: 'private', contentType: 'application/json', addRandomSuffix: false, abortSignal: AbortSignal.timeout(10000), ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}) })
      return r
    } catch (e) {
      if (i === 24 || (etag && !(e instanceof BlobPreconditionFailedError))) throw e
      await new Promise(s => setTimeout(s, Math.random() * 300))
    }
  }
}

// Cada escritura tarda unos 400 ms: las altas que llegan mientras tanto esperan y se guardan juntas en la siguiente.
let esperan = [], ocupado = false
const cambia = f => new Promise((bien, mal) => { esperan.push({ f, bien, mal }); if (!ocupado) vacia() })
async function vacia() {
  ocupado = true
  while (esperan.length) {
    const tanda = esperan; esperan = []
    try { const r = await guarda(tanda.map(x => x.f)); tanda.forEach((x, i) => x.bien(r[i])) } catch (e) { tanda.forEach(x => x.mal(e)) }
  }
  ocupado = false
}

export const todas = async () => (await lee()).lista.gente

const suya = (l, a) => l.gente.find(g => g.a.toLowerCase() === a.toLowerCase())
// Lleva la cuenta del día de una conexión. La IP no se guarda: solo su hash con una sal que cambia cada día
function cabe(l, que, ip) {
  const [una, total] = TOPES[que]
  const dia = new Date().toISOString().slice(0, 10)
  if (l.hoy.dia !== dia) l.hoy = { dia, sal: randomBytes(16).toString('hex'), altas: {} }
  const c = l.hoy[que] ??= {}, k = hash(l.hoy.sal + ip)
  if ((c[k] ?? 0) >= una || Object.values(c).reduce((s, n) => s + n, 0) >= total) return false
  return c[k] = (c[k] ?? 0) + 1
}

// clave: la de la sesión del navegador, que la guarda en una cookie. Con ella se le reconoce al volver
const alta = (l, a, clave) => { const [k, ...o] = l.listos?.[a.toLowerCase()] ?? [], g = { a, n: ++l.n, t: new Date().toISOString(), c: hash(clave), ...(k && { k, o }) }; l.gente.push(g); return g }
// Hasta que entra con X, es de quien la apuntó. Después, solo de los navegadores donde ha entrado
const esSuya = (g, clave) => typeof clave === 'string' && (g.j ? g.s.includes(hash(clave)) : g.c === hash(clave))
// X ha dicho que la cuenta es suya. Si no estaba en la lista, se apunta; si la había apuntado otra persona, esa persona la pierde
export const entra = (a, ip, clave) => cambia(l => {
  const ya = suya(l, a); if (!ya && ip && !cabe(l, 'altas', ip)) return { igual: true, tope: true }
  const g = ya ?? alta(l, a, clave); if (g.j && esSuya(g, clave)) return { igual: true, a: g.a, n: g.n }
  g.s = [...(g.j ? g.s : []), hash(clave)].slice(-5); g.j ||= 1; return { a: g.a, n: g.n }
})
// Al cerrar la sesión se libera el sitio de ese navegador. Si no, cerrar y volver a entrar acabaría echando a los demás, y volver a entrar cuesta dinero
export const cierra = (a, clave) => toca(a, clave, g => g.j ? (g.s = g.s.filter(h => h !== hash(clave)), {}) : { igual: true })
export const turnoEntra = ip => cambia(l => cabe(l, 'entradas', ip) ? { bien: true } : { igual: true, bien: false })
// A mano, sin pasar por X. Solo desde lista.mjs
export const apunta = (a, clave = randomBytes(16).toString('hex')) => cambia(l => { const ya = suya(l, a); if (ya) return { igual: true, ya: true, a: ya.a, n: ya.n }; const g = alta(l, a, clave); return { a, n: g.n, clave } })

// ---------- Los cargos. Nadie lleva el de otra persona, ni con otro puesto delante
// Lo que ve cada cual de lo suyo. sitio: si le falta la provincia; otro: si hay más propuestas; quedan: cuántas veces puede pegar otro tuit; busca: si aún no se han buscado los suyos
const vive = g => g.p ?? g.px
// Su enlace para compartir. El código sale de la clave, para que no baste con saber la arroba; v cambia con el cargo, la provincia y el sello, para que X no enseñe la tarjeta vieja
const codigo = g => hash(`ver:${g.c}`).slice(0, 8), ver = g => `/u/${g.a}-${codigo(g)}?v=${hash(`${g.k?.[0] ?? ''}|${vive(g) ?? ''}|3${g.j ? '|j' : ''}`).slice(0, 4)}`
export async function compartida(u) { // u: arroba-código
  const [, a, c] = /^(\w{1,15})-([0-9a-f]{8})$/.exec(u) ?? []; if (!a) return null
  const g = suya((await lee()).lista, a); return g && codigo(g) === c ? { a: g.a, n: g.n, t: g.t, k: g.k, p: vive(g), j: !!g.j, ver: ver(g) } : null
}
const vista = g => ({ k: g.k, p: vive(g), m: !g.x, j: !!g.j, sitio: !g.p, ver: ver(g), otro: !!g.o?.length, quedan: CAMBIOS - (g.v ?? 0), busca: !g.k && !g.b })
// Lo que se cambia desde la página pasa por aquí: solo toca lo suyo
const toca = (a, clave, f) => cambia(l => { const g = suya(l, a); return g && (clave === null || esSuya(g, clave)) ? f(g, l) : { igual: true, fuera: true } })
export const busca = async (a, clave) => { const g = suya((await lee()).lista, a); return g && esSuya(g, clave) ? { a: g.a, n: g.n, t: g.t, ...vista(g) } : null }
export const turno = ip => cambia(l => cabe(l, 'cargos', ip) ? { bien: true } : { igual: true, bien: false })
export const turnoBusca = (a, clave, ip) => toca(a, clave, (g, l) => { if (!vista(g).busca || !cabe(l, 'busca', ip)) return { igual: true, bien: false }; g.b = 1; return { bien: true } }) // una vez por persona, salga o no
export const nombra = (a, propuestas, clave) => toca(a, clave, (g, l) => {
  if (g.k && vista(g).quedan < 1) return { igual: true, ...vista(g) }
  const dados = new Set([g.k, ...l.gente.filter(p => p !== g).flatMap(p => [p.k, ...(p.o ?? [])]), ...Object.entries(l.listos ?? {}).filter(([p]) => p !== a.toLowerCase()).flatMap(([, l]) => l)].filter(Boolean).map(k => asunto(k[0])))
  const libres = propuestas.filter(p => { const de = asunto(p[0]); return !dados.has(de) && dados.add(de) }); if (!libres.length) return { igual: true, ninguno: true }
  if (g.k) g.v = (g.v ?? 0) + 1
  g.k = libres[0]; g.o = libres.slice(1); return vista(g)
})
export const rota = (a, clave) => toca(a, clave, g => { if (!g.o?.length) return { igual: true, ...vista(g) }; g.o.push(g.k); g.k = g.o.shift(); return vista(g) })
// La provincia: desde la página, con su clave; desde lista.mjs, sin ella (clave === null)
export const situa = (a, clave, prov, campo = 'p') => toca(a, clave, g => { g[campo] = prov; return { a: g.a, ...vista(g) } })
export const muestra = (a, clave, si) => toca(a, clave, g => { if (si) delete g.x; else g.x = 1; return { a: g.a, ...vista(g) } })
export const enMapa = async () => (await lee()).lista.gente.filter(g => !g.x).map(g => ({ a: g.a, p: vive(g), k: g.k?.[0], ver: ver(g) }))
// Uno a mano, a quien ya está en la lista. Solo desde lista.mjs.
export const pon = (a, k) => cambia(l => {
  const g = suya(l, a), de = asunto(k[0]); if (!g) return { igual: true, fuera: true }
  const otra = l.gente.find(p => p !== g && [p.k, ...(p.o ?? [])].some(q => q && asunto(q[0]) === de)); if (otra) return { igual: true, otra: otra.a }
  g.k = k; g.o = []; return { a: g.a }
})
// Los que ya están preparados: [[arroba, propuestas]…]. A quien ya tenga cargo no se le cambia, y lo que ya lleve otra persona se salta. Solo desde lista.mjs.
export const prepara = filas => cambia(l => {
  const dados = new Map(l.gente.flatMap(g => [g.k, ...(g.o ?? [])].filter(Boolean).map(k => [asunto(k[0]), g.a.toLowerCase()]))), saltadas = []; l.listos = {}
  for (const [a, propuestas] of filas) {
    const id = a.toLowerCase(), suyas = propuestas.filter(k => { const de = asunto(k[0]), otra = dados.get(de); if (otra && otra !== id) saltadas.push(`${k[0]} (@${a})`); if (!otra) dados.set(de, id); return !otra || otra === id }); if (suyas.length) l.listos[id] = suyas
  }
  const nuevos = l.gente.filter(g => !g.k && l.listos[g.a.toLowerCase()]); for (const g of nuevos) [g.k, ...g.o] = l.listos[g.a.toLowerCase()]
  return { listos: Object.keys(l.listos).length, nuevos: nuevos.map(g => g.a), saltadas }
})

// Con su clave, desde la página. Sin ella (clave === null), solo desde lista.mjs.
export const quita = async (a, clave) => { const r = await borra(a, clave); if (r.quitada) await del(`foto-${a.toLowerCase()}`, { abortSignal: AbortSignal.timeout(5000) }).catch(() => {}); return r }
const borra = (a, clave) => cambia(l => {
  const i = l.gente.findIndex(g => g.a.toLowerCase() === a.toLowerCase() && (clave === null || esSuya(g, clave)))
  if (i < 0) return { igual: true, quitada: false }
  l.gente.splice(i, 1)
  return { quitada: true }
})
