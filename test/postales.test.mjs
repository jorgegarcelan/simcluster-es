// Las postales: quién puede mandar una y a quién, quién la ve, quién la rompe y qué lleva dibujado
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import * as almacen from '../desarrollo/almacen.mjs'
import { sql, todo, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), S = await import('../src/lib/servidor/postales.js'), ruta = await import('../src/app/api/postales/route.js'), { anverso, reverso } = await import('../src/lib/comun/postal.js'), { EMBAJADAS } = await import('../src/lib/comun/embajadas.js'), { PROVINCIAS } = await import('../src/lib/comun/provincias.js')
const { enPalabras, esMensaje, MENSAJES, publica, rutaDePostal } = await import('../src/lib/comun/postales.js'), pagina = await import('../src/app/postales/[id]/page.jsx'), { GET: dibuja } = await import('../src/app/postales/[id]/postal.png/route.js'), { Una } = await import('../src/componentes/postales/Una.jsx'), { Escribir } = await import('../src/componentes/postales/Escribir.jsx')
console.log = () => {}; console.error = () => {}
beforeEach(async () => { almacen.vacia(); await vacia() })

const WEB = 'https://ejemplo.test', clave = a => createHash('md5').update(a).digest('hex'), que = id => ({ params: Promise.resolve({ id }) })
const llega = async (a, p, e) => { await L.entra(a, null, clave(a)); if (p) await L.situa(a, clave(a), p, ...(e ? ['p', e] : [])) }
const pide = async (a, metodo, datos, mas = {}) => { const r = await ruta[metodo](new Request(`${WEB}/api/postales`, { method: metodo, headers: { host: 'ejemplo.test', ...(a && { cookie: `sesion=${a}.${clave(a)}` }), ...(metodo !== 'GET' && { origin: WEB }), ...mas }, ...(datos && { body: JSON.stringify(datos) }) })); return { c: r.status, ...await r.json() } }
const manda = (a, para, mensaje = 'bar') => pide(a, 'POST', { para, m: mensaje }), llegan = async a => (await pide(a, 'GET')).postales

test('se manda desde donde vives y le llega a su buzón, y a nadie más', async () => {
  await llega('Ana', '44'); await llega('berto', '28'); await llega('carla', '08'); const { c, id } = await manda('Ana', '@BERTO'); assert.equal(c, 200); assert.match(id, /^[0-9a-f]{24}$/)
  const [p] = await llegan('berto'); assert.deepEqual([p.id, p.p, p.m, p.de.a, p.e], [id, '44', 'bar', 'Ana', undefined]); assert.deepEqual(await llegan('Ana'), []); assert.deepEqual(await llegan('carla'), []); assert.deepEqual(await llegan(null), [])
  await L.situa('Ana', clave('Ana'), '50'); assert.equal((await S.una(id)).p, '44', 'si se muda, sigue siendo de donde era')
})

test('desde una embajada lleva su país', async () => {
  await llega('ana', '00', 'PT'); await llega('berto', '28'); const { id } = await manda('ana', 'berto'), d = await S.una(id); assert.deepEqual([d.p, d.e, d.donde], ['00', 'PT', ['28', null]]); assert.match(enPalabras(d), /^Postal de Portugal, de @ana para @berto/)
})

test('hace falta haber entrado con X y haber dicho dónde se vive', async () => {
  await llega('berto', '28'); assert.equal((await manda(null, 'berto')).c, 401); const { clave: aMano } = await L.apunta('carla'); await L.situa('carla', aMano, '28')
  const r = await S.manda('carla', aMano, { para: 'berto', m: 'bar' }); assert.equal(r.fuera, true, 'a quien ha apuntado otra persona'); await llega('dani'); assert.match((await manda('dani', 'berto')).dice, /dónde vives/)
  assert.equal((await pide('berto', 'POST', { para: 'ana', m: 'bar' }, { origin: 'http://malo' })).c, 403, 'ni desde otra web'); assert.deepEqual([...await sql`select 1 from republica.postales`], [])
})

test('a quien no está y a quien se ha quitado del mapa se le contesta lo mismo, y a una misma persona no se le escribe', async () => {
  await llega('ana', '44'); await llega('berto', '28'); await L.muestra('berto', clave('berto'), false); const [no, fuera] = [await manda('ana', 'nadie'), await manda('ana', 'berto')]; assert.equal(no.c, 400); assert.deepEqual(no, fuera); assert.match((await manda('ana', 'ANA')).dice, /es la tuya/)
})

test('el mensaje es uno de los que hay', async () => {
  await llega('ana', '44'); await llega('berto', '28'); for (const m of [undefined, null, '', 'una cosa fea', '__proto__', 'constructor', ['bar'], 7]) { assert.equal(esMensaje(m), false); assert.equal((await pide('ana', 'POST', { para: 'berto', m })).c, 400) }
  for (const para of [undefined, null, 7, ['berto'], '', "'; drop"]) assert.equal((await pide('ana', 'POST', { para, m: 'bar' })).c, 400); for (const [id, t] of Object.entries(MENSAJES)) { assert.match(id, /^[a-z]{1,20}$/); assert.ok(t.length <= 64, id) }
})

test('una al día a cada persona, y diez en total', async () => {
  await llega('ana', '44'); await llega('berto', '28'); assert.equal((await manda('ana', 'berto')).c, 200); assert.match((await manda('ana', 'berto', 'wifi')).dice, /Mañana/); assert.equal((await manda('berto', 'ana')).c, 200, 'contestar sí')
  await sql`update republica.postales set dia = dia - 1`; assert.equal((await manda('ana', 'berto', 'wifi')).c, 200, 'al día siguiente'); assert.equal((await llegan('berto')).length, 2)
  for (let i = 0; i < 9; i++) { await llega(`p${i}`, '28'); assert.equal((await manda('ana', `p${i}`)).c, i < 8 ? 200 : 429, `la ${i + 3}`) }
})

test('la rompe quien la manda o quien la recibe, y se va para las dos', async () => {
  await llega('ana', '44'); await llega('berto', '28'); await llega('carla', '08'); const una = (await manda('ana', 'berto')).id, otra = (await manda('berto', 'ana')).id
  assert.equal((await pide('carla', 'DELETE', { id: una })).c, 404, 'nadie más'); assert.equal((await pide(null, 'DELETE', { id: una })).c, 401); assert.equal((await pide('ana', 'DELETE', { id: una })).c, 200); assert.deepEqual(await llegan('berto'), []); assert.equal(await S.una(una), null)
  assert.equal((await pide('ana', 'DELETE', { id: otra })).c, 200, 'también quien la recibe'); assert.equal((await pide('ana', 'DELETE', { id: otra })).c, 404); for (const id of [undefined, 'x', 7, ['a']]) assert.equal((await pide('ana', 'DELETE', { id })).c, 404)
})

test('quien se va de la lista se lleva las que mandó y las que le mandaron, y si cambia de arroba le siguen', async () => {
  await L.entra('ana', null, clave('ana'), '7'); await L.situa('ana', clave('ana'), '44'); await llega('berto', '28'); const { id } = await manda('ana', 'berto'); await manda('berto', 'ana'); await L.entra('ana_2', null, clave('ana_2'), '7'); assert.equal((await S.una(id)).de, 'ana_2'); assert.equal((await llegan('ana_2')).length, 1)
  await L.quita('ana_2', null); assert.deepEqual([...await sql`select 1 from republica.postales`], []); assert.ok(!(await todo()).includes(id))
})

test('de quien no sale en el mapa solo va la arroba', async () => {
  await llega('ana', '44'); await llega('berto', '28'); const { id } = await manda('ana', 'berto'); await L.muestra('ana', clave('ana'), false); assert.deepEqual((await llegan('berto'))[0].de, { a: 'ana' }); await L.muestra('berto', clave('berto'), false); assert.equal((await S.una(id)).donde, undefined, 'ni dónde vive')
  assert.ok(!/clave|cuenta|"n":/.test(JSON.stringify([await S.una(id), await llegan('berto')])))
})

test('la página de una no sale en los buscadores, y la que no está da un 404', async () => {
  await llega('ana', '44'); await llega('berto', '28'); const { id } = await manda('ana', 'berto'), m = await pagina.generateMetadata(que(id)); assert.deepEqual(m.robots, { index: false }); assert.deepEqual([m.openGraph.title, m.openGraph.images[0].url], ['Una postal de 404 Teruel', `/postales/${id}/postal.png`])
  for (const mala of ['x', 'f'.repeat(24), "'"]) { await assert.rejects(pagina.default(que(mala)), /404/, mala); assert.deepEqual(await pagina.generateMetadata(que(mala)), {}) }
  const h = pinta(Una, { d: await S.una(id) }); assert.match(h, /De @ana para @berto/); assert.match(h, /enchufes/); assert.doesNotMatch(h, /Romperla|x\.com\/intent/, 'sin entrar no se puede romper ni publicar')
})

test('la imagen que enseña X mide lo que pide y pesa lo que admite WhatsApp', async t => {
  const { fetch } = globalThis; globalThis.fetch = () => assert.fail('no hay que pedir la foto de nadie'); t.after(() => { globalThis.fetch = fetch }); await llega('ana', '44'); await llega('berto', '28'); const { id } = await manda('ana', 'berto'), pideLa = id => dibuja(new Request(`${WEB}/postales/${id}/postal.png`), que(id))
  const r = await pideLa(id), b = Buffer.from(await r.arrayBuffer()), i = await loadImage(b); assert.deepEqual([r.status, r.headers.get('x-robots-tag'), i.width, i.height], [200, 'noindex', 1200, 630]); assert.ok(b.length < 6e5, `pesa ${b.length}`); assert.equal((await pideLa('x')).headers.get('location'), `${WEB}/og.png`)
})

test('el tuit dice de dónde es y para quién, no empieza por la arroba y cabe', () => {
  const t = d => new URL(publica(d)).searchParams.get('text'), id = 'a'.repeat(24); assert.match(t({ id, para: 'berto', p: '44', m: 'bar' }), /^Una postal de 404 Teruel para @berto\.\n\n«Hemos encontrado.+»\n\nhttps:\/\/\S+\/postales\/a{24}$/); assert.equal(rutaDePostal(id), `/postales/${id}`)
  for (const m of Object.keys(MENSAJES)) for (const d of [...Object.keys(PROVINCIAS).map(p => ({ p })), ...Object.keys(EMBAJADAS).map(e => ({ p: '00', e }))]) assert.ok(t({ id, para: 'a'.repeat(15), m, ...d }).length <= 280, `${m} ${d.p} ${d.e ?? ''}`)
})

// Cada texto, con el sitio que ocupa de verdad: ninguno se sale del papel ni se corta
test('en el dibujo cabe todo, sea cual sea la provincia, el país, el mensaje y la arroba', () => {
  const x = createCanvas(860, 580).getContext('2d'), l = []; x.stroke = x.fill = x.fillRect = () => {} // solo las letras: lo demás tarda y no se mira
  x.fillText = (t, X, Y) => { const a = { left: 0, center: .5, right: 1 }[x.textAlign], w = x.measureText(t).width; l.push([t, X - w * a, X + w * (1 - a), Y]) }
  const mira = que => { for (const [t, x0, x1, y] of l) { assert.ok(!t.includes('…'), `${que}: se corta ${t}`); assert.ok(x0 >= 0 && x1 <= 838 && y > 0 && y < 560, `${que}: ${t} va de ${x0} a ${x1}, en ${y}`) } l.length = 0 }
  for (const d of [...Object.keys(PROVINCIAS).map(p => ({ p })), ...Object.keys(EMBAJADAS).map(e => ({ p: '00', e }))]) { anverso(x, d); mira(`delante ${d.p} ${d.e ?? ''}`); reverso(x, { ...d, de: 'w'.repeat(15), para: 'w'.repeat(15), donde: [d.p, d.e], m: 'bar', t: '2026-09-30T10:00:00Z' }); mira(`detrás ${d.p} ${d.e ?? ''}`) }
  for (const m of Object.keys(MENSAJES)) { reverso(x, { p: '44', de: 'ana', m }); const ultimo = l.findIndex(([t]) => t === 'ana'); assert.ok(l.slice(0, ultimo).every(([, , x1, y]) => x1 < 446 && y < 410), `${m} pisa la raya o la firma`); mira(m) }
})

test('la página donde se escribe dice qué falta', () => {
  const gente = [{ a: 'Ana', j: true, p: '44', ver: '/u/Ana-x' }, { a: 'berto', p: '28', ver: '/u/berto-x' }], h = a => pinta(Escribir, { gente, a }); assert.match(h('carla'), /@carla no sale en el mapa/); assert.match(h('carla'), /href="\/citaciones\?a=carla"/); assert.match(h('berto'), /todavía no ha entrado con X/); assert.match(h('no es eso'), /Eso no es una arroba/)
  assert.match(h(''), /aria-label="@Ana"/); for (const t of Object.values(MENSAJES)) assert.ok(h('').includes(t))
})
