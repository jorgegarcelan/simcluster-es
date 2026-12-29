// Las embajadas: qué país se puede decir, quién abre cada una y qué pasa cuando esa persona se muda, se quita del mapa o se va
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as almacen from '../desarrollo/almacen.mjs'
import { sql, todo, vacia } from './base.mjs'

const L = await import('../src/lib/servidor/lista.js'), ruta = await import('../src/app/api/lista/route.js'), { GET: mapa } = await import('../src/app/api/mapa/route.js')
const { domicilio, embajada, EMBAJADAS, sitio } = await import('../src/lib/comun/embajadas.js'), { PROVINCIAS } = await import('../src/lib/comun/provincias.js'), { visados } = await import('../src/lib/comun/visados.js')
const { embajadas } = await import('../src/componentes/mapa/provinciasDelMapa.js'), { halla } = await import('../src/componentes/mapa/halla.js'), { reparte } = await import('../src/componentes/constitucion/reparte.js')
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex')
// Un navegador donde ha entrado esa persona. Entre un cambio y otro pasa un poco, porque la base de pega cuenta en milisegundos
const dentro = async a => {
  await L.entra(a, null, clave(a))
  return async (metodo, datos) => { await new Promise(r => setTimeout(r, 3)); const r = await ruta[metodo](new Request('https://ejemplo.test/api/lista', { method: metodo, headers: { host: 'ejemplo.test', origin: 'https://ejemplo.test', cookie: `sesion=${a}.${clave(a)}` }, ...(datos && { body: JSON.stringify({ arroba: a, ...datos }) }) })); return { c: r.status, ...await r.json() } }
}
const vive = (quien, pais, provincia = '00') => quien('PUT', { provincia, pais })
const abren = async () => (await L.todas()).filter(g => g.abre).map(g => `${g.e} ${g.a}`).sort()

test('los países tienen un código, un nombre y, si se lo ponen, el de la República', () => {
  assert.ok(Object.keys(EMBAJADAS).length > 200); assert.ok(!EMBAJADAS.ES)
  for (const [e, [nombre, otro]] of Object.entries(EMBAJADAS)) { assert.match(e, /^[A-Z]{2}$/); assert.ok(nombre && nombre === nombre.trim() && otro !== '', e) }
  assert.equal(new Set(Object.values(EMBAJADAS).map(([n]) => n)).size, Object.keys(EMBAJADAS).length, 'ninguno se repite')
  assert.deepEqual([sitio('00', 'PT'), sitio('00'), sitio('28'), sitio()], [embajada('PT'), 'Localhost', PROVINCIAS['28'][1], undefined]); assert.deepEqual([domicilio('00', 'PT'), domicilio('00'), domicilio('28')], ['Fuera de España, en Portugal', 'Vivo fuera de España', 'Madrid'])
})

test('el país se puede decir o no, y solo si se vive fuera', async () => {
  const ana = await dentro('ana'); let r = await vive(ana, ''); assert.deepEqual([r.c, r.p, r.e, r.abre, r.sitio], [200, '00', null, false, false], 'sin decirlo, en Localhost'); const sin = r.ver
  r = await vive(ana, 'PT'); assert.deepEqual([r.c, r.p, r.e, r.abre], [200, '00', 'PT', true]); assert.notEqual(r.ver, sin, 'cambia la tarjeta de X'); const antes = await todo()
  for (const [pais, provincia] of [['ES'], ['XX'], ['pt'], ['Portugal'], ['toString'], ['__proto__'], [['PT']], [{}], [1], ['PT', '28']]) assert.deepEqual(await vive(ana, pais, provincia), { c: 400, error: 'pais' }, JSON.stringify([pais, provincia]))
  assert.deepEqual(await vive(ana, 'PT', '99'), { c: 400, error: 'provincia' }); assert.equal(await todo(), antes, 'lo que no vale no cambia nada')
  await L.situa('ana', null, '41', 'px'); assert.equal((await ana('GET')).e, 'PT', 'la provincia de su perfil no toca el país')
  r = await vive(ana, undefined); assert.deepEqual([r.p, r.e, r.abre], ['00', null, false], 'se puede dejar de decir')
})

test('quien vuelve a España no deja guardado el país, tampoco con una versión de la web que no sepa de países', async () => {
  const ana = await dentro('ana'), queda = async () => (await sql`select pais, pais_desde from republica.personas`)[0], nada = { pais: null, pais_desde: null }
  await vive(ana, 'PT'); const r = await vive(ana, '', '28'); assert.deepEqual([r.p, r.e, r.abre], ['28', null, false]); assert.deepEqual(await queda(), nada)
  await vive(ana, 'PT'); await sql`update republica.personas set provincia = '28' where id = 'ana'`; assert.deepEqual(await queda(), nada); await assert.rejects(sql`update republica.personas set provincia = '00', pais = 'pt'`, e => e.code === '23514')
})

test('abre la embajada quien llega primero, sin mirar el número de su DNIA', async () => {
  const [ana, berto, carla] = [await dentro('ana'), await dentro('berto'), await dentro('carla')]
  assert.equal((await vive(berto, 'PT')).abre, true); assert.equal((await vive(ana, 'PT')).abre, false); assert.equal((await vive(carla, 'MX')).abre, true); assert.deepEqual(await abren(), ['MX carla', 'PT berto'])
  assert.equal((await vive(berto, 'PT')).abre, true, 'guardar lo mismo no le quita el sitio')
  assert.equal((await vive(berto, 'MX')).abre, false); assert.deepEqual(await abren(), ['MX carla', 'PT ana'], 'al mudarse, pasa a quien llegó después'); await vive(berto, 'PT'); assert.deepEqual(await abren(), ['MX carla', 'PT ana'], 'y si vuelve, va detrás')
  await L.quita('ana', null); assert.deepEqual(await abren(), ['MX carla', 'PT berto'], 'al irse de la lista, lo mismo'); assert.equal((await berto('GET')).abre, true); await vive(carla, '', '28'); assert.deepEqual(await abren(), ['PT berto'], 'y si no queda nadie, se cierra')
})

test('quien no sale en el mapa no abre ninguna, y no se nota que está', async () => {
  const [ana, berto] = [await dentro('ana'), await dentro('berto')]; await vive(ana, 'PT'); await vive(berto, 'PT')
  assert.equal((await ana('PUT', { mapa: false })).abre, false); assert.deepEqual(await abren(), ['PT berto']); const { gente } = await (await mapa()).json(); assert.deepEqual(gente.map(g => [g.a, g.p, g.e]), [['berto', '00', 'PT']])
  const [, u] = (await ana('GET')).ver.match(/^\/u\/([^?]+)/), g = await L.compartida(u); assert.equal(g.abre, false); assert.ok(!visados(g).some(v => v.id === 'embajada'), 'su pasaporte no lleva el visado')
  assert.equal((await ana('PUT', { mapa: true })).abre, true, 'si vuelve a salir, recupera el sitio'); assert.deepEqual(await abren(), ['PT ana']); assert.deepEqual(visados(await L.compartida(u)).find(v => v.id === 'embajada'), { id: 'embajada', que: 'embajada', e: 'PT' })
})

test('al cambiar de arroba en X se conserva la embajada', async () => {
  await L.entra('ana', null, clave('ana'), '77'); await L.situa('ana', null, '00', 'p', 'PT'); const [antes] = await L.todas(); await L.entra('anita', null, clave('anita'), '77'); const [g] = await L.todas(); assert.deepEqual([g.a, g.e, g.et, g.abre], ['anita', 'PT', antes.et, true])
})

test('en el mapa, de más gente a menos, y al final quien no ha dicho el país', () => {
  const g = (a, e) => ({ a, p: '00', ...(e && { e }) }), gente = [g('uno'), g('dos', 'PT'), g('tres', 'MX'), g('cuatro', 'MX'), g('cinco', 'DE'), g('seis')], orden = (...x) => embajadas(...x).map(([e, l]) => `${e}${l.length}`)
  assert.deepEqual(orden(gente), ['MX2', 'DE1', 'PT1', '2']); assert.deepEqual(orden(gente, 'PT'), ['PT1', 'MX2', 'DE1', '2'], 'la que se busca, delante'); assert.deepEqual(orden(gente, ''), ['2', 'MX2', 'DE1', 'PT1']); assert.deepEqual(orden([]), [])
  const [mx] = halla('mexi', gente); assert.deepEqual([mx.p, mx.e, mx.n], ['00', 'MX', 2], 'se busca con tildes o sin ellas'); assert.deepEqual(halla('francia', gente), [], 'solo salen las que están abiertas'); assert.equal(halla('', gente).length, 53)
  assert.deepEqual(reparte(gente).flat(2).map(([p, l]) => `${p}${l.length}`).sort(), ['002', 'DE1', 'MX2', 'PT1'], 'en la Constitución, cada una por su lado')
})
