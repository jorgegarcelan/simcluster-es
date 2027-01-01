// A dónde se vuelve después de entrar con X: a la idea o a la candidatura de la que se salió, o a la toma de posesión, y nunca fuera de la web
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import * as almacen from '../desarrollo/almacen.mjs'
import { acepta, pega } from '../desarrollo/pega.mjs'
import { sql, vacia } from './base.mjs'

const { entraDesde, seVuelve } = await import('../src/lib/comun/vuelta.js'), { rutaDeIdea } = await import('../src/lib/comun/ideas.js'), { CONCURSOS, rutaDe } = await import('../src/lib/comun/concursos.js')
const x = await import('../src/app/api/x/route.js'), vuelve = await import('../src/app/api/x/vuelve/route.js'), ideas = await import('../src/app/api/ideas/route.js'), L = await import('../src/lib/servidor/lista.js'), I = await import('../src/lib/servidor/ideas.js')
console.log = () => {}; console.error = () => {} // lo que se gasta y lo que falla
beforeEach(async () => { almacen.vacia(); await vacia(); Object.assign(pega, { sinRed: false, entradas: 0, perfiles: {}, fichas: {} }) })

const WEB = 'https://ejemplo.test', ID = 'a1b2c3d4e5f6', CLAVE = 'c'.repeat(32), VALEN = ['/jura', '/ideas', rutaDeIdea(ID), ...CONCURSOS.flatMap(c => [`/concursos/${c.id}`, rutaDe(c, { id: ID })])]
const NO = ['/jura/', `/jura/${ID}`, '/juras', '', '/', '//otro.com', '//otro.com/ideas', '/\\otro.com', 'https://otro.com', `https://otro.com/ideas/${ID}`, 'javascript:alert(1)', 'ideas', '/ideas/', '/ideas//otro.com', `/ideas/${ID}/..`, `/ideas/${ID}//otro.com`, '/ideas/../perfil', '/ideas/%2e%2e', '/ideas@otro.com', '/ideas.otro.com', `/ideas/${ID}\n`, `/ideas/${ID}\r\nSet-Cookie: a=b`, `/ideas/${ID};a=b`, `/ideas/${ID}?a=b`, `/ideas/${ID}#x=bien`, `/ideas/${ID.toUpperCase()}`, `/ideas/${ID}0`, '/concursos', '/concursos/otro', `/concursos/otro/${ID}`, '/administracion', '/perfil', '/api/x']

// Un navegador que sale hacia X y vuelve. galleta: la del viaje
const va = async (ruta, cookie = '') => { const r = await x.GET(new Request(`${WEB}/api/x${ruta}`, { headers: { host: 'ejemplo.test', cookie } })); return { a: r.headers.get('location'), galleta: r.headers.get('set-cookie')?.split(';')[0] } }
const llega = async (url, cookie) => { const r = await vuelve.GET(new Request(url, { headers: { host: 'ejemplo.test', cookie } })); return { a: r.headers.get('location'), galletas: r.headers.getSetCookie().map(g => g.split(';')[0]) } }
const con = ruta => `?de=${encodeURIComponent(ruta)}`, entra = async (quien, ruta) => { const { a, galleta } = await va(ruta); return llega(acepta(a, quien), galleta) }

test('solo se vuelve a la toma de posesión, a las ideas, a un concurso o a una candidatura, y a ninguna otra dirección', () => {
  for (const r of VALEN) { assert.ok(seVuelve(r), r); assert.equal(entraDesde(r), `/api/x?de=${r}`) }
  for (const r of [...NO, null, undefined, ['/ideas']]) { assert.ok(!seVuelve(r), String(r)); assert.equal(entraDesde(r), '/api/x') }
})

test('quien entra desde una de esas páginas vuelve a ella, y con otra cosa en el enlace, a la portada', async () => {
  for (const r of VALEN) assert.equal((await entra('ana', con(r))).a, `${r}#x=bien`)
  for (const r of NO) assert.match((await va(con(r))).galleta, /^x=[0-9a-f]{32}\.[\w-]{43}$/, `no se guarda ${r}`)
  assert.equal((await entra('ana', con('//otro.com'))).a, '/#x=bien'); assert.equal((await entra('ana', '')).a, '/#x=bien'); assert.equal((await entra('ana', '?cita=demo')).a, '/#x=bien')
})

test('la página se vuelve a mirar al llegar, por si alguien cambia la cookie', async () => {
  for (const r of ['//otro', '/perfil', '/concursos/otro', `/ideas/${ID}0`]) { const { a, galleta } = await va(''); assert.equal((await llega(acepta(a, 'ana'), `${galleta}.${r}`)).a, '/#x=bien', r) }
  for (const r of ['//otro.com', 'https://otro.com', `/ideas/${ID}?a`, '/\\otro.com']) { const { a, galleta } = await va(''); assert.equal((await llega(acepta(a, 'ana'), `${galleta}.${r}`)).a, '/#x=perdido', r) }
  assert.equal(pega.entradas, 4, 'con una cookie que no se entiende ni se le pregunta a X')
})

test('si no se ha podido entrar se acaba en la portada, que es la que lo explica', async () => {
  const ruta = con(rutaDeIdea(ID)), sale = () => va(ruta); let v = await sale(); assert.equal((await llega(`${WEB}/api/x/vuelve?error=access_denied`, v.galleta)).a, '/#x=cancelado')
  v = await sale(); assert.equal((await llega(acepta(v.a, 'ana'), '')).a, '/#x=perdido'); pega.sinRed = true; assert.equal((await entra('ana', ruta)).a, '/#x=fallo'); pega.sinRed = false
  await entra('ana', ruta); pega.fichas.ana = { id: '999' }; assert.equal((await entra('ana', ruta)).a, '/#x=ajena')
  await sql`update republica.estado set abierta = false`; assert.equal((await sale()).a, '/#x=parada')
})

test('quien ya había entrado vuelve a la página sin pasar por X', async () => {
  await L.entra('ana', null, CLAVE); const cookie = `sesion=ana.${CLAVE}`
  for (const [ruta, a] of [[con(rutaDeIdea(ID)), rutaDeIdea(ID)], ['', '/'], [con('//otro.com'), '/'], ['?cita=demo', '/']]) assert.equal((await va(ruta, cookie)).a, a)
})

test('quien entra por primera vez desde una idea la puede firmar al volver, aunque no haya dicho su provincia', async () => {
  await L.entra('ana', null, CLAVE); const { id } = await I.propone('ana', CLAVE, { texto: 'Que haya más cafés.' }, '10.0.0.1'), { a, galletas } = await entra('berto', con(rutaDeIdea(id))); assert.equal(a, `/ideas/${id}#x=bien`)
  const r = await ideas.PUT(new Request(`${WEB}/api/ideas`, { method: 'PUT', headers: { host: 'ejemplo.test', origin: WEB, cookie: galletas.find(g => g.startsWith('sesion=')) }, body: JSON.stringify({ id, firma: true }) })); assert.equal(r.status, 200); assert.deepEqual((await I.ideas())[0].ultimas, ['berto'])
})

test('al volver, la página olvida a quien recordaba el navegador y quita el aviso de la dirección', async t => {
  const puesto = {}, ponle = (n, v) => { puesto[n] = Object.getOwnPropertyDescriptor(globalThis, n); Object.defineProperty(globalThis, n, { value: v, configurable: true, writable: true }) }
  t.after(() => { for (const [n, d] of Object.entries(puesto)) if (d) Object.defineProperty(globalThis, n, d); else delete globalThis[n] })
  const pedido = [], guarda = { lista: JSON.stringify({ a: 'berto', clave: 'de-pega', k: ['Notario/a de Sillas'] }), removeItem(n) { delete this[n] } }; let va
  ponle('localStorage', guarda); ponle('location', { hash: '#x=bien', pathname: rutaDeIdea(ID), search: '' }); ponle('history', { replaceState: (a, b, c) => { va = c } }); ponle('fetch', async (u, o) => { pedido.push(o.method); return Response.json({ a: 'ana', n: 1, j: true }) })
  const { refresca, yo } = await import('../src/componentes/comun/sesion.js'); await refresca(); assert.equal(va, rutaDeIdea(ID)); assert.deepEqual(pedido, ['GET'], 'no manda la clave de la otra cuenta'); assert.deepEqual(yo(), { a: 'ana', n: 1, j: true })
  va = undefined; globalThis.location.hash = '#papeleta'; await refresca(); assert.equal(va, undefined); assert.deepEqual(yo(), { a: 'ana', n: 1, j: true }, 'sin venir de X no se olvida nada')
})
