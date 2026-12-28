// El juego en local, lleno de gente inventada que va votando sola. No toca los datos de verdad: guarda en .data/juego-demo.json, que se rehace al arrancar.
// Arriba de cada página salen los botones para saltar a la noche del 31 y al Gobierno, y para dejar X sin saldo
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { NOMBRES, TUITS, azar, pais, uno } from './gente-del-juego.mjs'
import { SITIOS, pega } from './pega.mjs'

const FICHERO = join(process.cwd(), '.data', 'juego-demo.json'), H = 36e5 // no con import.meta.url: Next.js daría error si el fichero aún no existe
// Antes de cargar nada del juego: datos en un fichero, tuits que valen siempre y un recuento corto
for (const k of ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) delete process.env[k]
Object.assign(process.env, { URNA_FICHERO: FICHERO, JURA_DE_PEGA: '1', ESCRUTINIO: '1.2' })
globalThis.urnaDeFichero ??= { cuenta: new Map(), turnos: { get: () => 0, set() {} } } // sin turnos, para poder repetir las cosas sin esperar

const { porTemas } = await import('../lib/juego/cargo.js'), { PUESTOS } = await import('../lib/juego/datos.js')
const { alta } = await import('../lib/juego/pais.js'), { cierre } = await import('../lib/juego/tiempo.js'), { hash, urna } = await import('../lib/juego/urna.js')

// ---------- El país. Next.js puede cargar este fichero más de una vez, y la gente y el reloj son los de la primera
if (!globalThis.demoDelJuego) {
  const { datos, gente, cargoPara } = pais(hash); mkdirSync(dirname(FICHERO), { recursive: true }); writeFileSync(FICHERO, JSON.stringify(datos))
  globalThis.demoDelJuego = { sinSaldo: false, autores: new Map(), cierre: cierre() }
  // Para que se vea cómo se mueve, cada pocos segundos alguien le da un ministerio a alguien
  setInterval(async () => {
    if (Date.now() >= cierre()) return
    const k = hash(`rato${Math.floor(azar() * 1e6)}`.padEnd(32, '0')); let a = uno(gente), nueva = 0
    if (azar() < .12) { const otra = `demo_${uno(NOMBRES)}${Math.floor(azar() * 90) + 10}`; if (!await urna.lee('padron', otra)) { await alta(otra, otra); gente.push(a = otra); nueva = 1 } }
    if (!await urna.lee('padron', a)) return
    const c = cargoPara(a); await urna.guarda('votos', `${k}:${a}`, { k, id: a, c, t: Date.now() }); await urna.suma('cuentas', `${a}:${c}`, 1); await urna.suma('cuentas', '*', 1)
    await urna.guarda('ultimos', await urna.siguiente('ultimos') % 16, { t: Date.now(), a, c, ...(nueva && { nueva }) })
  }, 6000).unref()
}
const demo = globalThis.demoDelJuego

// Lo llama app/(juego)/juego/fase
globalThis.saltaDeFase = async f => {
  demo.sinSaldo = f === 'cupo'; if (demo.sinSaldo) return
  const h = Date.now(), cuando = { abierto: demo.cierre > h ? demo.cierre : h + 96 * H, noche: h + 5e3, gobierno: h - 10 * 6e4 }[f]; if (!cuando) return
  process.env.CIERRE = String(cuando); await urna.borra('acta', 'final')
}

// ---------- X y OpenAI. Los tuits son inventados y salen al azar. Lo que no es del juego lo sigue contestando lo que hubiera, que es lo de la página de espera
// Pone f en lugar de o[k]. f recibe lo que hubiera antes, sin apilarse si este fichero se carga otra vez
const cambia = (o, k, f) => { const antes = o[k]?.antes ?? o[k]; o[k] = Object.assign(function (...x) { return f.call(this, antes, ...x) }, { antes }) }
const nombre = a => a.replace(/^demo_/, '').replace(/^./, c => c.toUpperCase())

cambia(SITIOS, 'api.x.com', (antes, u, o) => {
  if (/oauth2|users\/me$/.test(u.pathname)) return antes(u, o)
  const [, a] = /username\/(\w+)/.exec(u.pathname) ?? [], cuantos = Number(u.searchParams.get('max_results'))
  if (pega.perfiles[a]) return antes(u)
  if (demo.sinSaldo) return Response.json({ type: 'https://api.x.com/2/problems/credits-depleted' }, { status: 402 })
  if (a) return Response.json({ data: { id: a, username: a, name: nombre(a), location: ['Zaragoza, España', 'Vigo', 'Madrid', 'En localhost'][a.length % 4], description: 'Hago cosas con ordenadores.' } })
  const desde = Math.floor(Math.random() * TUITS.length)
  return Response.json({ data: Array.from({ length: Math.min(cuantos, 14) }, (_, i) => ({ text: TUITS[(desde + i) % TUITS.length] })) })
})
// Vale cualquier enlace con la forma https://x.com/tu_arroba/status/12345. De quién es se sabe por lo que manda la web, porque a X se le pregunta solo por el número
const ENLACE = /x\.com\/(\w+)\/status\/(\d+)/g
cambia(Request.prototype, 'text', async function (antes) { const t = await antes.call(this); for (const [, a, id] of t.matchAll(ENLACE)) demo.autores.set(id, a); return t })
cambia(Request.prototype, 'json', async function (antes) { const d = await antes.call(this); for (const [, , id] of JSON.stringify(d ?? '').matchAll(ENLACE)) demo.autores.delete(id); return d }) // la página de espera lee así lo suyo
cambia(SITIOS, 'publish.x.com', (antes, u) => {
  const id = /status\/(\d+)$/.exec(u.searchParams.get('url'))?.[1], a = demo.autores.get(id); if (!a) return antes(u)
  return Response.json({ author_url: `https://x.com/${a}`, author_name: nombre(a), html: `<p>${TUITS[Number(id.slice(-6)) % TUITS.length]}</p>` })
})
// El cargo sale de los temas de los tuits, como cuando OpenAI no contesta
cambia(pega, 'cargos', (antes, e) => {
  if (!e.tuits?.length || !e.tuits.every(t => TUITS.includes(t.texto))) return antes(e)
  return porTemas('', e.tuits.map(t => t.texto)).flatMap(([cargo, porque, tuit]) => { const puesto = PUESTOS.find(p => cargo.startsWith(p + ' ')); return puesto ? { puesto, destino: cargo.slice(puesto.length + 1), porque, tuit } : [] })
})
