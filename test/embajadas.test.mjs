// Las embajadas: qué país se puede decir, quién abre cada una, quién está al frente y qué pasa cuando esa persona se muda, se quita del mapa o se va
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
const frentes = async () => (await L.todas()).filter(g => g.frente).map(g => `${g.e} ${g.a}`).sort()
const abrieron = async () => (await sql`select pais, persona from republica.embajadas order by pais`).map(x => `${x.pais} ${x.persona}`), haceDias = () => sql`update republica.embajadas set abierta = abierta - interval '2 days'`
const enlace = async quien => (await quien('GET')).ver.match(/^\/u\/([^?]+)/)[1], sellos = (g, propio) => visados(g, {}, propio).filter(v => ['embajada', 'abrio'].includes(v.que)).map(v => `${v.que} ${v.e}${v.suya ? ' suya' : ''}`)

test('los países tienen un código, un nombre y, si se lo ponen, el de la República', () => {
  assert.ok(Object.keys(EMBAJADAS).length > 200); assert.ok(!EMBAJADAS.ES)
  for (const [e, [nombre, otro]] of Object.entries(EMBAJADAS)) { assert.match(e, /^[A-Z]{2}$/); assert.ok(nombre && nombre === nombre.trim() && otro !== '', e) }
  assert.equal(new Set(Object.values(EMBAJADAS).map(([n]) => n)).size, Object.keys(EMBAJADAS).length, 'ninguno se repite')
  assert.deepEqual([sitio('00', 'PT'), sitio('00'), sitio('28'), sitio()], [embajada('PT'), 'Localhost', PROVINCIAS['28'][1], undefined]); assert.deepEqual([domicilio('00', 'PT'), domicilio('00'), domicilio('28')], ['Fuera de España, en Portugal', 'Vivo fuera de España', 'Madrid'])
})

test('el país se puede decir o no, y solo si se vive fuera', async () => {
  const ana = await dentro('ana'); let r = await vive(ana, ''); assert.deepEqual([r.c, r.p, r.e, r.frente, r.sitio], [200, '00', null, false, false], 'sin decirlo, en Localhost'); const sin = r.ver
  r = await vive(ana, 'PT'); assert.deepEqual([r.c, r.p, r.e, r.frente], [200, '00', 'PT', true]); assert.notEqual(r.ver, sin, 'cambia la tarjeta de X'); const antes = await todo()
  for (const [pais, provincia] of [['ES'], ['XX'], ['pt'], ['Portugal'], ['toString'], ['__proto__'], [['PT']], [{}], [1], ['PT', '28']]) assert.deepEqual(await vive(ana, pais, provincia), { c: 400, error: 'pais' }, JSON.stringify([pais, provincia]))
  assert.deepEqual(await vive(ana, 'PT', '99'), { c: 400, error: 'provincia' }); assert.equal(await todo(), antes, 'lo que no vale no cambia nada')
  await L.situa('ana', null, '41', 'px'); assert.equal((await ana('GET')).e, 'PT', 'la provincia de su perfil no toca el país')
  r = await vive(ana, undefined); assert.deepEqual([r.p, r.e, r.frente], ['00', null, false], 'se puede dejar de decir')
})

test('quien vuelve a España no deja guardado el país, tampoco con una versión de la web que no sepa de países', async () => {
  const ana = await dentro('ana'), queda = async () => (await sql`select pais, pais_desde from republica.personas`)[0], nada = { pais: null, pais_desde: null }
  await vive(ana, 'PT'); const r = await vive(ana, '', '28'); assert.deepEqual([r.p, r.e, r.frente], ['28', null, false]); assert.deepEqual(await queda(), nada)
  await vive(ana, 'PT'); await sql`update republica.personas set provincia = '28' where id = 'ana'`; assert.deepEqual(await queda(), nada); await assert.rejects(sql`update republica.personas set provincia = '00', pais = 'pt'`, e => e.code === '23514')
})

test('al frente está quien lleva más tiempo, sin mirar el número de su DNIA', async () => {
  const [ana, berto, carla] = [await dentro('ana'), await dentro('berto'), await dentro('carla')]
  assert.equal((await vive(berto, 'PT')).frente, true); assert.equal((await vive(ana, 'PT')).frente, false); assert.equal((await vive(carla, 'MX')).frente, true); assert.deepEqual(await frentes(), ['MX carla', 'PT berto'])
  assert.equal((await vive(berto, 'PT')).frente, true, 'guardar lo mismo no le quita el sitio')
  assert.equal((await vive(berto, 'MX')).frente, false); assert.deepEqual(await frentes(), ['MX carla', 'PT ana'], 'al mudarse, pasa a quien llegó después'); await vive(berto, 'PT'); assert.deepEqual(await frentes(), ['MX carla', 'PT ana'], 'y si vuelve, va detrás')
  await L.quita('ana', null); assert.deepEqual(await frentes(), ['MX carla', 'PT berto'], 'al irse de la lista, lo mismo'); assert.equal((await berto('GET')).frente, true); await vive(carla, '', '28'); assert.deepEqual(await frentes(), ['PT berto'], 'y si no queda nadie, no hay nadie al frente')
})

test('quien abre una embajada lo conserva en su pasaporte aunque se mude o vuelva a España', async () => {
  const [ana, luis] = [await dentro('ana'), await dentro('luis')]; await vive(ana, 'CH'); await vive(luis, 'CH'); await haceDias(); const [{ abierta }] = await sql`select abierta from republica.embajadas`, mira = async () => [sellos(await ana('GET'), true), sellos(await luis('GET'), true)]
  assert.deepEqual(await mira(), [['embajada CH suya'], []]); await vive(ana, '', '28'); assert.deepEqual(await mira(), [['abrio CH'], ['embajada CH']], 'cambia el sello de Ana, y Luis pasa al frente sin haberla abierto')
  assert.deepEqual((await L.compartida(await enlace(ana))).abrio.map(([e, c]) => [e, +new Date(c)]), [['CH', +abierta]], 'también se ve en su pasaporte público, con el día')
  await vive(ana, 'PT'); assert.deepEqual((await mira())[0], ['embajada PT suya', 'abrio CH']); await haceDias(); await vive(ana, 'CH'); assert.deepEqual(await mira(), [['abrio CH', 'abrio PT'], ['embajada CH']], 'si vuelve, va detrás, pero la abrió'); assert.deepEqual(await abrieron(), ['CH ana', 'PT ana'])
  await vive(luis, '', '28'); assert.deepEqual(await mira(), [['embajada CH suya', 'abrio PT'], []])
})

test('mudarse antes de un día no cuenta: ni por error ni para juntar sellos', async () => {
  const [ana, luis] = [await dentro('ana'), await dentro('luis')]; for (const e of ['SE', 'NO', 'FI', 'CH']) await vive(ana, e); assert.deepEqual(await abrieron(), ['CH ana'])
  await vive(luis, 'CH'); await vive(ana, '', '28'); assert.deepEqual(await abrieron(), ['CH luis'], 'la abre quien llegó después'); assert.deepEqual(sellos(await ana('GET'), true), []); assert.deepEqual(sellos(await luis('GET'), true), ['embajada CH suya'])
  await vive(luis, ''); assert.deepEqual(await abrieron(), []); await vive(ana, 'CH'); assert.deepEqual(await abrieron(), ['CH ana'])
})

test('quien se va de la lista se va de su embajada, que sigue abierta sin su nombre', async () => {
  const [luis, ana] = [await dentro('luis'), await dentro('ana')]; await vive(ana, 'CH'); await vive(luis, 'CH'); await haceDias(); await ana('DELETE', {}); assert.deepEqual(await abrieron(), ['CH null']); assert.ok(!(await todo()).includes('ana'))
  assert.deepEqual(sellos(await luis('GET'), true), ['embajada CH'], 'quien queda está al frente, pero no la abrió'); const otra = await dentro('ana'); await vive(otra, 'CH'); assert.deepEqual(sellos(await otra('GET'), true), [], 'y si vuelve, empieza de cero')
})

test('quien no sale en el mapa no está al frente de ninguna, y no se nota que está', async () => {
  const [ana, berto] = [await dentro('ana'), await dentro('berto')]; await vive(ana, 'PT'); await vive(berto, 'PT')
  assert.equal((await ana('PUT', { mapa: false })).frente, false); assert.deepEqual(await frentes(), ['PT berto']); const { gente } = await (await mapa()).json(); assert.deepEqual(gente.map(g => [g.a, g.p, g.e]), [['berto', '00', 'PT']])
  const [, u] = (await ana('GET')).ver.match(/^\/u\/([^?]+)/), g = await L.compartida(u); assert.equal(g.frente, false); assert.ok(!visados(g).some(v => v.id === 'embajada'), 'su pasaporte no lleva el visado'); assert.deepEqual(sellos(g), []); await haceDias(); await vive(ana, '', '28'); assert.equal((await L.compartida(u)).abrio, undefined, 'ni dice dónde ha vivido'); assert.deepEqual(sellos(await ana('GET'), true), ['abrio PT'], 'en el suyo sí lo ve'); await vive(ana, 'PT')
  await sql`update republica.personas set pais_desde = pais_desde - interval '1 day' where id = 'ana'`; assert.equal((await ana('PUT', { mapa: true })).frente, true, 'si vuelve a salir, recupera el sitio'); assert.deepEqual(await frentes(), ['PT ana']); assert.deepEqual(visados(await L.compartida(u)).find(v => v.que === 'embajada'), { id: 'embajada', que: 'embajada', e: 'PT', suya: true })
  const carla = await dentro('carla'); await carla('PUT', { mapa: false }); await vive(carla, 'MX'); assert.deepEqual(await abrieron(), ['PT ana'], 'sin salir en el mapa no se abre ninguna'); await carla('PUT', { mapa: true }); assert.deepEqual(await abrieron(), ['MX carla', 'PT ana'])
})

test('al cambiar de arroba en X se conserva la embajada', async () => {
  await L.entra('ana', null, clave('ana'), '77'); await L.situa('ana', null, '00', 'p', 'PT'); const [antes] = await L.todas(); await L.entra('anita', null, clave('anita'), '77'); const [g] = await L.todas(); assert.deepEqual([g.a, g.e, g.et, g.frente], ['anita', 'PT', antes.et, true]); assert.deepEqual(await abrieron(), ['PT anita'])
})

test('en el mapa, de más gente a menos, y al final quien no ha dicho el país', () => {
  const g = (a, e) => ({ a, p: '00', ...(e && { e }) }), gente = [g('uno'), g('dos', 'PT'), g('tres', 'MX'), g('cuatro', 'MX'), g('cinco', 'DE'), g('seis')], orden = (...x) => embajadas(...x).map(([e, l]) => `${e}${l.length}`)
  assert.deepEqual(orden(gente), ['MX2', 'DE1', 'PT1', '2']); assert.deepEqual(orden(gente, 'PT'), ['PT1', 'MX2', 'DE1', '2'], 'la que se busca, delante'); assert.deepEqual(orden(gente, ''), ['2', 'MX2', 'DE1', 'PT1']); assert.deepEqual(orden([]), [])
  const [mx] = halla('mexi', gente); assert.deepEqual([mx.p, mx.e, mx.n], ['00', 'MX', 2], 'se busca con tildes o sin ellas'); assert.deepEqual(halla('francia', gente), [], 'solo salen las que están abiertas'); assert.equal(halla('', gente).length, 53)
  assert.deepEqual(reparte(gente).flat(2).map(([p, l]) => `${p}${l.length}`).sort(), ['002', 'DE1', 'MX2', 'PT1'], 'en la Constitución, cada una por su lado')
})
