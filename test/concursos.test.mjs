// Los concursos: presentarse, votar, cerrar y quién gana
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { sql, todo, vacia } from './base.mjs'
import * as almacen from '../desarrollo/almacen.mjs'

const L = await import('../src/lib/servidor/lista.js'), C = await import('../src/lib/servidor/copia.js'), ruta = await import('../src/app/api/concursos/route.js')
const { cierra, CONCURSOS, pegaEn, primera } = await import('../src/lib/comun/concursos.js'), WEB = 'https://ejemplo.test', FECHAS = CONCURSOS.map(c => c.hasta), [moneda, diseno] = CONCURSOS
const DISENO = 'botijo-oro-flor-25-azul-50-8-3-4 Compila y reza' // lo que se guarda de un diseño: lo explica disenos.js
console.error = () => {}
beforeEach(async () => { almacen.vacia(); await vacia(); for (const c of CONCURSOS) c.hasta = new Date(Date.now() + 864e5).toISOString() })

const clave = a => createHash('md5').update(a).digest('hex')
// Un navegador donde ha entrado esa persona. Cada uno, desde su conexión
const dentro = async (a, ip = a) => {
  await L.entra(a, null, clave(a))
  return async (metodo, datos, mas = {}) => {
    const r = await ruta[metodo](new Request(`${WEB}/api/concursos?mias`, { method: metodo, headers: { host: 'ejemplo.test', cookie: `sesion=${a}.${clave(a)}`, 'x-real-ip': ip, ...(metodo !== 'GET' && { origin: WEB }), ...mas }, ...(datos && { body: JSON.stringify(datos) }) })); return { c: r.status, cache: r.headers.get('cache-control'), ...await r.json() }
  }
}
const publicos = async () => { const r = await ruta.GET(new Request(`${WEB}/api/concursos`)); return { cache: r.headers.get('cache-control'), ...await r.json() } }
const va = async (c = moneda) => (await publicos()).concursos.find(x => x.id === c.id).candidaturas.map(x => [x.texto, x.votos])
const presenta = async (quien, texto, c = moneda, mas) => (await quien('POST', { concurso: c.id, texto, ...mas })).id

test('presentarse, votar, cambiar el voto y quitarlo', async () => {
  const ana = await dentro('Ana'), berto = await dentro('berto'), carla = await dentro('carla'); const duro = await presenta(ana, '  El   duro ', moneda, { porque: 'Porque lo es.' }), token = await presenta(berto, 'El token'); assert.ok(duro && token)
  assert.deepEqual(await carla('PUT', { id: duro, voto: true }), { c: 200, cache: 'no-store', votada: true }); await carla('PUT', { id: duro, voto: true }); assert.deepEqual(await va(), [['El duro', 1], ['El token', 0]], 'dos veces es un voto')
  await carla('PUT', { id: token, voto: true }); assert.deepEqual(await va(), [['El token', 1], ['El duro', 0]], 'el voto cambia de sitio')
  await carla('PUT', { id: duro, voto: false }); assert.deepEqual(await va(), [['El token', 1], ['El duro', 0]], 'quitárselo a la que no se ha votado no hace nada'); await carla('PUT', { id: token, voto: false }); assert.deepEqual(await va(), [['El duro', 0], ['El token', 0]])
  assert.equal((await ana('PUT', { id: duro, voto: true })).c, 400, 'nadie vota la suya'); assert.equal((await ana('PUT', { id: 'nada', voto: true })).c, 404)
  const suya = await presenta(carla, DISENO, diseno); await ana('PUT', { id: token, voto: true }); await ana('PUT', { id: suya, voto: true }); assert.deepEqual([await va(), await va(diseno)], [[['El token', 1], ['El duro', 0]], [[DISENO, 1]]], 'un voto en cada concurso')
})

test('una por persona, y nadie presenta lo que ya está', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'); const id = await presenta(ana, 'El duro'); assert.match((await ana('POST', { concurso: 'moneda', texto: 'La perra' })).dice, /^Ya te has presentado/); assert.match((await berto('POST', { concurso: 'moneda', texto: 'el DURO' })).dice, /otra persona/)
  assert.equal((await berto('DELETE', { id })).c, 404, 'la de otra persona no se retira'); assert.equal((await ana('DELETE', { id })).retirada, true); assert.ok(await presenta(berto, 'el DURO')); assert.ok(await presenta(ana, 'La perra')); assert.ok(await presenta(ana, DISENO, diseno), 'en otro concurso sí')
})

test('lo que se admite', async () => {
  const ana = await dentro('ana'); for (const texto of ['', 'ab', '123', 'x'.repeat(moneda.largo.max + 1), 'malo.com', 'la @alguien', '\u3164\u3164\u3164', '\u2800\u2800\u2800', { a: 1 }]) assert.equal((await ana('POST', { concurso: 'moneda', texto })).c, 400, String(texto))
  for (const porque of ['x'.repeat(141), 'Mira https://malo.test']) assert.equal((await ana('POST', { concurso: 'moneda', texto: 'El duro', porque })).c, 400, porque); assert.equal((await ana('POST', { concurso: 'nada', texto: 'El duro' })).c, 404); assert.equal((await va()).length, 0)
  assert.ok(await presenta(ana, 'El Ñu', moneda, { porque: '  ' })); assert.equal('porque' in (await publicos()).concursos[0].candidaturas[0], false)
})

test('en el taller solo entra un diseño que se pueda dibujar', async () => {
  const ana = await dentro('ana'), manda = texto => ana('POST', { concurso: 'diseno', texto }); for (const texto of ['El duro', 'botijo-oro-flor-25-azul-50-8-3 Le falta un trozo', 'dragon-oro-flor-25-azul-50-8-3-4 No hay dragones', 'constructor-oro-flor-25-azul-50-8-3-4 Ni trampas', 'botijo-oro-flor-25-azul-50-99-3-4 Demasiadas puntas', 'botijo-oro-flor-25-azul-50-08-3-4 Con un cero de más', DISENO.split(' ')[0], `${DISENO}${'x'.repeat(28)}`, DISENO.replace('reza', 'mira malo.com'), DISENO.replace('reza', '@alguien')]) assert.equal((await manda(texto)).c, 400, texto)
  assert.equal((await manda(DISENO)).c, 200); assert.match((await (await dentro('berto'))('POST', { concurso: 'diseno', texto: DISENO.toUpperCase().replace(/^\S+/, x => x.toLowerCase()) })).dice, /otra persona/, 'el mismo, con otras mayúsculas')
})

test('al cerrarse gana la más votada y, si empatan, la que se presentó antes. Ya no cambia nada', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'), jefe = await dentro('jgarcelan'), duro = await presenta(ana, 'El duro'), token = await presenta(berto, 'El token'); await sql`update republica.candidaturas set cuando = cuando - interval '1 hour' where id = ${duro}`
  await ana('PUT', { id: token, voto: true }); await berto('PUT', { id: duro, voto: true }); moneda.hasta = new Date(Date.now() - 1000).toISOString(); assert.equal((await publicos()).concursos[0].abierto, false); assert.equal((await publicos()).concursos[1].abierto, true)
  const carla = await dentro('carla'); for (const r of [await carla('POST', { concurso: 'moneda', texto: 'La perra' }), await carla('PUT', { id: token, voto: true }), await ana('PUT', { id: token, voto: false }), await ana('DELETE', { id: duro })]) assert.deepEqual([r.c, r.dice], [400, 'Este concurso ya está cerrado.'])
  assert.deepEqual(await va(), [['El duro', 1], ['El token', 1]]); assert.equal((await jefe('DELETE', { id: duro })).c, 200, 'quien modera sí puede'); assert.deepEqual(await va(), [['El token', 1]])
})

test('quien se va se lleva su voto, pero no cambia el resultado que ya está apuntado', async () => {
  const [ana, berto, carla, dani] = await Promise.all(['ana', 'berto', 'carla', 'dani'].map(a => dentro(a))), token = await presenta(ana, 'El token'), duro = await presenta(berto, 'El duro'); await carla('PUT', { id: token, voto: true }); await dani('PUT', { id: token, voto: true }); await ana('PUT', { id: duro, voto: true })
  const l = async () => (await publicos()).concursos[0].candidaturas; moneda.hasta = new Date(Date.now() - 1000).toISOString(); assert.equal(primera(moneda, await l()).texto, 'El token')
  await L.quita('carla', clave('carla')); await L.quita('dani', clave('dani')); assert.equal(primera(moneda, await l()).texto, 'El duro', 'sin apuntarlo, el recuento cambia')
  const apuntado = { ...moneda, gano: 'El token' }, { a, id, votos } = primera(apuntado, await l()); assert.deepEqual([a, id, votos], ['ana', token, undefined]); await L.quita('ana', clave('ana')); assert.deepEqual(primera(apuntado, await l()), { texto: 'El token' })
  assert.equal(primera(moneda, []), null); assert.equal(primera(moneda, [{ texto: 'El duro', votos: 0 }]), null, 'sin votos no gana nadie')
})

test('solo quien ha entrado con X, y desde la web', async () => {
  const ana = await dentro('ana'), id = await presenta(ana, 'El duro'), { clave: deAntes } = await L.apunta('carla')
  const otra = (metodo, datos, cookie) => ruta[metodo](new Request(`${WEB}/api/concursos`, { method: metodo, headers: { host: 'ejemplo.test', origin: WEB, ...(cookie && { cookie }) }, body: JSON.stringify(datos) })).then(r => r.status)
  for (const cookie of [null, `sesion=ana.${clave('otra')}`, `sesion=carla.${deAntes}`]) for (const [metodo, datos] of [['POST', { concurso: 'diseno', texto: DISENO }], ['PUT', { id, voto: true }], ['DELETE', { id }]]) assert.equal(await otra(metodo, datos, cookie), 401)
  assert.equal((await ana('POST', { concurso: 'diseno', texto: DISENO }, { origin: 'http://malo' })).c, 403); assert.equal((await ana('POST', { concurso: 'diseno', texto: DISENO }, { origin: 'null' })).c, 403); assert.deepEqual([await va(), await va(diseno)], [[['El duro', 0]], []])
})

test('el voto es secreto', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'); await L.nombra('ana', [['Notario/a de Cafés', 'Por los cafés']], clave('ana')); const id = await presenta(ana, 'El duro'); await berto('PUT', { id, voto: true })
  const r = await publicos(); assert.match(r.cache, /s-maxage=15/); assert.ok(!JSON.stringify(r).includes('berto')); assert.deepEqual(Object.keys(r.concursos[0].candidaturas[0]).sort(), ['a', 'id', 'k', 't', 'texto', 'ver', 'votos'])
  const deAna = await ana('GET'), deBerto = await berto('GET'); assert.equal(deAna.cache, 'no-store'); assert.ok(!JSON.stringify(deAna).includes('berto'), 'ni a quien recibe el voto'); assert.deepEqual([deAna, deBerto].map(x => { const [c] = x.concursos[0].candidaturas; return [c.mia, c.votada] }), [[true, false], [false, true]])
  await L.muestra('ana', clave('ana'), false); assert.deepEqual(Object.keys((await publicos()).concursos[0].candidaturas[0]).sort(), ['a', 'id', 't', 'texto', 'votos'], 'de quien no sale en el mapa, solo la arroba')
})

test('al irse alguien se van su candidatura y su voto, y las copias lo llevan todo', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'), duro = await presenta(ana, 'El duro', moneda, { porque: 'Porque sí.' }), token = await presenta(berto, 'El token'); await ana('PUT', { id: token, voto: true }); await berto('PUT', { id: duro, voto: true })
  const { nombre } = await C.guarda(), buena = await C.vuelca(); await L.quita('ana', clave('ana')); assert.deepEqual(await va(), [['El token', 0]]); assert.ok(!(await todo()).includes('ana')); assert.ok(C.compara(buena, await C.vuelca(), { conserva: true }).includes('Cambian los concursos o sus votos.'))
  await C.abre(false); await C.restaura(nombre); assert.deepEqual(C.compara(buena, await C.vuelca(), { conserva: true }), []); assert.deepEqual(await va(), [['El duro', 1], ['El token', 1]])
  const { candidaturas, ...vieja } = JSON.parse(almacen.lee(nombre)); vieja.gente = vieja.gente.filter(g => g.a !== 'berto'); await almacen.put('copias/vieja.json', JSON.stringify(vieja)); await C.restaura('copias/vieja.json'); assert.deepEqual(await va(), [['El duro', 0]], 'una copia de antes no se los lleva por delante'); assert.match(C.revisa({ ...vieja, candidaturas }).join(), /berto/)
})

test('los concursos están bien puestos', () => {
  for (const c of CONCURSOS) if (c.gano) assert.ok(!pegaEn(c, c.gano) && new Date(c.hasta) < new Date(), 'gano se apunta al cerrarse')
  for (const [i, c] of CONCURSOS.entries()) { assert.match(c.id, /^[a-z]{1,20}$/); assert.ok(c.taller || c.largo.min >= 3 && c.largo.max <= 80); assert.match(FECHAS[i], /^\d{4}-\d\d-\d\dT23:59:59\+0[12]:00$/) }
  assert.equal(new Set(CONCURSOS.map(c => c.id)).size, CONCURSOS.length); assert.equal(cierra({ hasta: '2027-01-10T23:59:59+01:00' }), 'domingo 10 de enero')
})

test('quien llega con la dirección de un concurso aplazado va a la lista, y ninguna redirección tapa uno abierto', async () => {
  const { default: config } = await import('../next.config.mjs'), r = (await config('phase-production-build').redirects()).filter(x => x.source.startsWith('/concursos'))
  assert.ok(r.some(x => x.source === '/concursos/lema')); for (const x of r) { assert.deepEqual([x.destination, x.permanent], ['/concursos', false]); assert.ok(!CONCURSOS.some(c => x.source.endsWith(`/${c.id}`)), `${x.source} está abierto: quita su línea de next.config.mjs`) }
})
