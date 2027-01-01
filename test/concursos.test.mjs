// Los concursos: presentarse, votar, cerrar y quién gana
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { sql, todo, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'
import { existsSync, readFileSync } from 'node:fs'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import * as almacen from '../desarrollo/almacen.mjs'
import { pega } from '../desarrollo/pega.mjs'

const L = await import('../src/lib/servidor/lista.js'), C = await import('../src/lib/servidor/copia.js'), ruta = await import('../src/app/api/concursos/route.js'), rutaDisenos = await import('../src/app/api/disenos/[nombre]/route.js')
const { abre, cambiaDibujos, cierra, concurso, CONCURSOS, conOtroNombre, enOrden, laEnsena, pegaEn, pideElVoto, plazo, PORQUE, primera, queEspera, sePresenta } = await import('../src/lib/comun/concursos.js'), { pesa } = await import('../src/lib/comun/ideas.js'), WEB = 'https://ejemplo.test', DE_VERDAD = CONCURSOS.map(c => ({ ...c })), [moneda] = CONCURSOS; CONCURSOS.splice(1); delete moneda.desde; delete moneda.aplazado // aquí solo están el de la moneda, sin aplazar, y los inventados
const otro = { id: 'otro', titulo: 'Otro', que: '', gana: '', pide: 'Otra cosa', largo: { min: 3, max: 80 } }; CONCURSOS.push(otro) // para ver que cada uno va por su lado, y que no todos llevan imágenes
console.error = () => {}
beforeEach(async () => { almacen.vacia(); await vacia(); pega.revisa = pega.revisaTexto = () => true; for (const c of CONCURSOS) { c.hasta = new Date(Date.now() + 864e5).toISOString(); delete c.desde; delete c.aplazado } })

const clave = a => createHash('md5').update(a).digest('hex')
// Un navegador donde ha entrado esa persona. Cada uno, desde su conexión
const dentro = async (a, ip = a, cuenta = null) => {
  await L.entra(a, null, clave(a), cuenta)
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
  const suya = await presenta(carla, 'La cosa', otro); await ana('PUT', { id: token, voto: true }); await ana('PUT', { id: suya, voto: true }); assert.deepEqual([await va(), await va(otro)], [[['El token', 1], ['El duro', 0]], [['La cosa', 1]]], 'un voto en cada concurso')
})

test('una por persona, y nadie presenta lo que ya está', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'); const id = await presenta(ana, 'El duro'); assert.match((await ana('POST', { concurso: 'moneda', texto: 'La perra' })).dice, /^Ya te has presentado/); assert.match((await berto('POST', { concurso: 'moneda', texto: 'el DURO' })).dice, /^Ese nombre .+ otra persona/)
  assert.equal((await berto('DELETE', { id })).c, 404, 'la de otra persona no se retira'); assert.equal((await ana('DELETE', { id })).retirada, true); assert.ok(await presenta(berto, 'el DURO')); assert.ok(await presenta(ana, 'La perra')); assert.ok(await presenta(ana, 'La cosa', otro), 'en otro concurso sí'); assert.match((await berto('POST', { concurso: 'otro', texto: 'la cosa' })).dice, /^Ese texto .+ otra persona/)
})

test('lo que se admite', async () => {
  const ana = await dentro('ana'); for (const texto of ['', 'ab', '123', 'x'.repeat(moneda.largo.max + 1), 'malo.com', 'la @alguien', '\u3164\u3164\u3164', '\u2800\u2800\u2800', { a: 1 }]) assert.equal((await ana('POST', { concurso: 'moneda', texto })).c, 400, String(texto))
  for (const porque of ['x'.repeat(141), 'Mira https://malo.test']) assert.equal((await ana('POST', { concurso: 'moneda', texto: 'El duro', porque })).c, 400, porque); assert.equal((await ana('POST', { concurso: 'nada', texto: 'El duro' })).c, 404); assert.equal((await va()).length, 0)
  assert.ok(await presenta(ana, 'El Ñu', moneda, { porque: '  ' })); assert.equal('porque' in (await publicos()).concursos[0].candidaturas[0], false)
})

// Un JPEG de verdad, en base64, como lo manda el formulario
const foto = async (w = 300, h = 140, tipo = 'jpeg') => { const cv = createCanvas(w, h), x = cv.getContext('2d'); x.fillStyle = '#246'; x.fillRect(0, 0, w, h); return (await cv.encode(tipo)).toString('base64') }
const guardadas = async () => (await almacen.list({ prefix: 'disenos/' })).blobs.map(b => b.pathname), pide = nombre => rutaDisenos.GET(new Request(`${WEB}/api/disenos/${nombre}`), { params: Promise.resolve({ nombre }) })

test('las imágenes se publican en su orden y se van con la candidatura', async () => {
  await dentro('jefa'); const ana = await dentro('ana'), id = await presenta(ana, 'El duro', moneda, { imagenes: [await foto(), await foto(100, 400)] }), [{ imagenes }] = (await publicos()).concursos[0].candidaturas
  assert.deepEqual(imagenes.map(n => n.split('-')[1]), ['300x140', '100x400']); assert.deepEqual((await guardadas()).sort(), imagenes.map(n => `disenos/${n}`).sort())
  const r = await pide(imagenes[0]); assert.deepEqual([r.status, r.headers.get('content-type'), r.headers.get('x-content-type-options')], [200, 'image/jpeg', 'nosniff']); assert.equal(Buffer.from(await r.arrayBuffer()).readUInt16BE(0), 0xffd8)
  await almacen.put('fotos/x', 'secreto', {}); for (const malo of ['nada', '../fotos/x', `${'a'.repeat(24)}-10x10`]) assert.equal((await pide(malo)).status, 404, malo)
  almacen.rompe(true); assert.notEqual((await ana('DELETE', { id })).c, 200); assert.equal((await va()).length, 1, 'si no se pueden borrar, no se retira'); almacen.rompe(false)
  assert.equal((await ana('DELETE', { id })).retirada, true); assert.deepEqual(await guardadas(), []); assert.equal((await pide(imagenes[0])).status, 404)
  await presenta(ana, 'El duro', moneda, { imagenes: [await foto()] }); almacen.rompe(true); await assert.rejects(L.quita('ana', clave('ana'))); almacen.rompe(false); await L.quita('ana', clave('ana')); assert.deepEqual([await guardadas(), await va()], [[], []], 'quien se va se las lleva')
})

test('una imagen no puede mentir sobre lo que mide', async () => {
  // Una marca sin largo hace saltar a quien se fíe de ella hasta una medida falsa, metida en un comentario
  const b = Buffer.from(await foto(1700, 1700), 'base64'), comentario = n => { const c = Buffer.alloc(n + 2); c.writeUInt16BE(0xfffe); c.writeUInt16BE(n, 2); return c }, falsa = Buffer.from('ffc0001108006400640301', 'hex')
  const mentira = Buffer.concat([b.subarray(0, 2), Buffer.from('ff01', 'hex'), comentario(60_000), comentario(20_000), b.subarray(2)]); falsa.copy(mentira, 4 + 0xfffe)
  assert.equal((await (await dentro('ana'))('POST', { concurso: 'moneda', texto: 'El duro', imagenes: [mentira.toString('base64')] })).c, 400); assert.deepEqual(await guardadas(), [])
})

test('si el concurso se cierra mientras se revisan las imágenes, ya no se entra', async () => {
  const ana = await dentro('ana'); pega.revisa = () => { moneda.hasta = new Date(Date.now() - 1000).toISOString(); return true }
  assert.equal((await ana('POST', { concurso: 'moneda', texto: 'El duro', imagenes: [await foto()] })).c, 400); assert.deepEqual([await guardadas(), await va()], [[], []])
})

test('solo entran imágenes, las justas, y si se pueden enseñar', async () => {
  const ana = await dentro('ana'), manda = (imagenes, c = moneda) => ana('POST', { concurso: c.id, texto: 'El duro', imagenes }), buena = await foto(), partida = Buffer.from(buena, 'base64').subarray(0, 200).toString('base64')
  for (const [que, l] of Object.entries({ demasiadas: Array(moneda.imagenes + 1).fill(buena), 'no es una lista': buena, 'no es texto': [7], 'un PNG': [await foto(300, 140, 'png')], 'no es una imagen': [Buffer.from('<svg/>').toString('base64')], partida: [partida], enorme: [await foto(1700, 90)], minúscula: [await foto(20, 20)] })) assert.equal((await manda(l)).c, 400, que)
  assert.equal((await manda([buena], otro)).c, 400, 'este no lleva imágenes'); assert.deepEqual([await guardadas(), await va()], [[], []])
  let vistas = 0; pega.revisa = b => { vistas++; assert.equal(b.readUInt16BE(0), 0xffd8); return vistas < 2 }; const r = await manda([buena, buena]); assert.equal(r.c, 400); assert.equal(vistas, 2, 'se miran todas'); assert.deepEqual([await guardadas(), await va()], [[], []])
  pega.revisa = () => null; assert.ok((await manda([buena])).c >= 500, 'si no se puede revisar, no se publica'); assert.deepEqual([await guardadas(), await va()], [[], []])
  pega.revisa = () => { vistas++; return true }; vistas = 0; assert.equal((await manda([buena])).c, 200); assert.equal((await manda([buena])).c, 400); assert.equal(vistas, 1, 'a quien ya se ha presentado no se le revisa nada'); assert.equal((await guardadas()).length, 1)
  assert.equal((await (await dentro('berto'))('POST', { concurso: 'moneda', texto: 'EL DURO', imagenes: [buena] })).c, 400); assert.equal((await guardadas()).length, 1, 'las de quien llega tarde se borran')
})

test('donde hacen falta las dos caras no entra quien pone menos, y se le dice cuál falta', async t => {
  moneda.caras = ['anverso', 'reverso']; t.after(() => { delete moneda.caras }); const ana = await dentro('ana'), buena = await foto(), con = imagenes => ana('POST', { concurso: 'moneda', texto: 'El duro', imagenes })
  for (const [l, falta] of [[undefined, 'el anverso y el reverso'], [[], 'el anverso y el reverso'], [[buena], 'el reverso']]) { const r = await con(l); assert.deepEqual([r.c, r.dice], [400, `Falta por poner ${falta}.`]) }
  assert.deepEqual([await guardadas(), await va()], [[], []]); assert.equal((await con([buena, buena])).c, 200); assert.equal((await guardadas()).length, 2)
})

test('el nombre y el porqué también se revisan, y si no pasan no se guarda nada', async () => {
  const ana = await dentro('ana'), manda = mas => ana('POST', { concurso: 'moneda', texto: 'El duro', ...mas }); let leido = [], vistas = 0; pega.revisa = () => { vistas++; return true }
  pega.revisaTexto = t => { leido.push(t); return !t.includes('feo') }
  for (const mas of [{ texto: 'El feo' }, { porque: 'Porque es feo.', imagenes: [await foto()] }]) { const r = await manda(mas); assert.equal(r.c, 400); assert.match(r.dice, /no pasa la revisión/) }
  assert.deepEqual(leido, ['El feo', 'El duro\nPorque es feo.']); assert.equal(vistas, 0, 'sin texto no hace falta mirar las imágenes'); assert.deepEqual([await guardadas(), await va()], [[], []])
  pega.revisaTexto = () => null; assert.ok((await manda()).c >= 500, 'si no se puede revisar, no se publica'); assert.deepEqual(await va(), [])
  pega.revisaTexto = t => { leido.push(t); return true }; leido = []; assert.equal((await manda()).c, 200); assert.equal((await manda()).c, 400); assert.deepEqual(leido, ['El duro'], 'a quien ya se ha presentado no se le revisa nada')
})

test('al cerrarse gana la más votada y, si empatan, la que se presentó antes. Ya no cambia nada', async () => {
  const jefe = await dentro('jefa', 'jefa', '1'), ana = await dentro('ana'), berto = await dentro('berto'), duro = await presenta(ana, 'El duro'), token = await presenta(berto, 'El token'); await sql`update republica.candidaturas set cuando = cuando - interval '1 hour' where id = ${duro}`
  await ana('PUT', { id: token, voto: true }); await berto('PUT', { id: duro, voto: true }); moneda.hasta = new Date(Date.now() - 1000).toISOString(); assert.equal((await publicos()).concursos[0].abierto, false); assert.equal((await publicos()).concursos[1].abierto, true)
  const carla = await dentro('carla'); for (const r of [await carla('POST', { concurso: 'moneda', texto: 'La perra' }), await carla('PUT', { id: token, voto: true }), await ana('PUT', { id: token, voto: false }), await ana('DELETE', { id: duro })]) assert.deepEqual([r.c, r.dice], [400, 'Este concurso ya está cerrado.'])
  assert.deepEqual(await va(), [['El duro', 1], ['El token', 1]]); assert.equal((await jefe('DELETE', { id: duro })).c, 200, 'el superadmin sí puede'); assert.deepEqual(await va(), [['El token', 1]])
})

test('quien se va se lleva su voto, pero no cambia el resultado que ya está apuntado', async () => {
  await dentro('jefa'); const [ana, berto, carla, dani] = await Promise.all(['ana', 'berto', 'carla', 'dani'].map(a => dentro(a))), token = await presenta(ana, 'El token'), duro = await presenta(berto, 'El duro'); await carla('PUT', { id: token, voto: true }); await dani('PUT', { id: token, voto: true }); await ana('PUT', { id: duro, voto: true })
  const l = async () => (await publicos()).concursos[0].candidaturas; moneda.hasta = new Date(Date.now() - 1000).toISOString(); assert.equal(primera(moneda, await l()).texto, 'El token')
  await L.quita('carla', clave('carla')); await L.quita('dani', clave('dani')); assert.equal(primera(moneda, await l()).texto, 'El duro', 'sin apuntarlo, el recuento cambia')
  const apuntado = { ...moneda, gano: 'El token' }, { a, id, votos } = primera(apuntado, await l()); assert.deepEqual([a, id, votos], ['ana', token, undefined]); await L.quita('ana', clave('ana')); assert.deepEqual(primera(apuntado, await l()), { texto: 'El token' })
  assert.equal(primera(moneda, []), null); assert.equal(primera(moneda, [{ texto: 'El duro', votos: 0 }]), null, 'sin votos no gana nadie')
})

test('solo quien ha entrado con X, y desde la web', async () => {
  const ana = await dentro('ana'), id = await presenta(ana, 'El duro'), { clave: deAntes } = await L.apunta('carla')
  const otra = (metodo, datos, cookie) => ruta[metodo](new Request(`${WEB}/api/concursos`, { method: metodo, headers: { host: 'ejemplo.test', origin: WEB, ...(cookie && { cookie }) }, body: JSON.stringify(datos) })).then(r => r.status)
  for (const cookie of [null, `sesion=ana.${clave('otra')}`, `sesion=carla.${deAntes}`]) for (const [metodo, datos] of [['POST', { concurso: 'moneda', texto: 'La perra' }], ['PUT', { id, voto: true }], ['DELETE', { id }]]) assert.equal(await otra(metodo, datos, cookie), 401)
  assert.equal((await ana('POST', { concurso: 'moneda', texto: 'La perra' }, { origin: 'http://malo' })).c, 403); assert.equal((await ana('POST', { concurso: 'moneda', texto: 'La perra' }, { origin: 'null' })).c, 403); assert.deepEqual(await va(), [['El duro', 0]])
})

test('el voto es secreto', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'); await L.nombra('ana', [['Notario/a de Cafés', 'Por los cafés']], clave('ana')); const id = await presenta(ana, 'El duro'); await berto('PUT', { id, voto: true })
  const r = await publicos(); assert.match(r.cache, /s-maxage=15/); assert.ok(!JSON.stringify(r).includes('berto')); assert.deepEqual(Object.keys(r.concursos[0].candidaturas[0]).sort(), ['a', 'id', 'k', 't', 'texto', 'ver', 'votos'])
  const deAna = await ana('GET'), deBerto = await berto('GET'); assert.equal(deAna.cache, 'no-store'); assert.ok(!JSON.stringify(deAna).includes('berto'), 'ni a quien recibe el voto'); assert.deepEqual([deAna, deBerto].map(x => { const [c] = x.concursos[0].candidaturas; return [c.mia, c.votada] }), [[true, false], [false, true]])
  await L.muestra('ana', clave('ana'), false); assert.deepEqual(Object.keys((await publicos()).concursos[0].candidaturas[0]).sort(), ['a', 'id', 't', 'texto', 'votos'], 'de quien no sale en el mapa, solo la arroba')
})

test('al irse alguien se van su candidatura y su voto, y las copias lo llevan todo', async () => {
  await dentro('jefa'); const ana = await dentro('ana'), berto = await dentro('berto'), duro = await presenta(ana, 'El duro', moneda, { porque: 'Porque sí.', imagenes: [await foto()] }), token = await presenta(berto, 'El token'); await ana('PUT', { id: token, voto: true }); await berto('PUT', { id: duro, voto: true })
  const { nombre } = await C.guarda(), buena = await C.vuelca(); await L.quita('ana', clave('ana')); assert.deepEqual(await va(), [['El token', 0]]); assert.ok(!(await todo()).includes('ana')); assert.ok(C.compara(buena, await C.vuelca(), { conserva: true }).includes('Cambian los concursos o sus votos.'))
  await C.abre(false); await C.restaura(nombre); assert.deepEqual(C.compara(buena, await C.vuelca(), { conserva: true }), []); assert.deepEqual(await va(), [['El duro', 1], ['El token', 1]])
  assert.ok(buena.candidaturas[0].i.length); const sinImagenes = JSON.parse(almacen.lee(nombre)); for (const c of sinImagenes.candidaturas) delete c.i; for (const i of sinImagenes.ideas) delete i.m; await almacen.put('copias/sin.json', JSON.stringify(sinImagenes)); await C.restaura('copias/sin.json'); assert.equal((await publicos()).concursos[0].candidaturas[0].imagenes, undefined, 'una copia de antes de las imágenes también vale')
  const { candidaturas, ...vieja } = JSON.parse(almacen.lee(nombre)); vieja.gente = vieja.gente.filter(g => g.a !== 'berto'); await almacen.put('copias/vieja.json', JSON.stringify(vieja)); await C.restaura('copias/vieja.json'); assert.deepEqual(await va(), [['El duro', 0]], 'una copia de antes no se los lleva por delante'); assert.match(C.revisa({ ...vieja, candidaturas }).join(), /berto/)
})

test('se enseña antes el que se cierra antes, y los cerrados van detrás', async () => {
  const { elAbierto } = await import('../src/lib/servidor/concursos.js')
  const de = (id, hasta, abierto) => ({ id, hasta, abierto }), l = [de('viejo', '2026-01-01', false), de('lejos', '2027-03-01', true), de('nuevo', '2026-06-01', false), de('pronto', '2027-01-01', true)]
  assert.deepEqual(enOrden(l).map(c => c.id), ['pronto', 'lejos', 'nuevo', 'viejo']); assert.deepEqual(enOrden(l.map(({ abierto, ...c }) => c)).map(c => c.id), ['viejo', 'nuevo', 'pronto', 'lejos'], 'sin saber si están abiertos, por fecha')
  otro.hasta = new Date(Date.now() + 36e5).toISOString(); assert.equal(elAbierto(CONCURSOS).id, 'otro'); otro.hasta = '2026-01-01'; assert.equal(elAbierto(CONCURSOS).id, 'moneda'); moneda.hasta = '2026-01-01'; assert.equal(elAbierto(CONCURSOS), undefined); assert.equal(elAbierto(undefined), undefined)
  const h2 = l => [...pinta(Concursos, { l }).matchAll(/<h2>(.+?)<\/h2>/g)].map(m => m[1]).filter(t => /^(Otro|La moneda)/.test(t)); assert.deepEqual(h2([de('moneda', '2026-01-01', false), de('otro', '2027-01-01', true)]), ['Otro', moneda.titulo])
})

const enDias = n => new Date(Date.now() + n * 864e5).toISOString()

test('mientras está aplazado se presenta y se retira, pero no se vota, y los votos que había siguen', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'), carla = await dentro('carla'), duro = await presenta(ana, 'El duro'), token = await presenta(berto, 'El token'); await carla('PUT', { id: duro, voto: true })
  Object.assign(moneda, { desde: enDias(5), aplazado: true, hasta: enDias(20) }); const c = async () => (await publicos()).concursos[0]; assert.deepEqual([(await c()).abierto, (await c()).espera, (await c()).hasta], [true, true, moneda.hasta]); assert.deepEqual(await va(), [['El duro', 1], ['El token', 0]])
  for (const d of [{ id: token, voto: true }, { id: duro, voto: false }]) { const r = await carla('PUT', d); assert.deepEqual([r.c, r.dice], [400, queEspera(moneda)]) } assert.match(queEspera(moneda), /^Aplazado\. Se vuelve a votar el /); assert.deepEqual(await va(), [['El duro', 1], ['El token', 0]])
  assert.ok(await presenta(carla, 'La perra')); assert.equal((await berto('DELETE', { id: token })).c, 200); assert.deepEqual(await va(), [['El duro', 1], ['La perra', 0]]); assert.equal((await publicos()).concursos[1].espera, undefined, 'el otro se sigue votando')
  moneda.desde = enDias(-1); assert.equal((await c()).espera, undefined); assert.equal((await berto('PUT', { id: duro, voto: true })).c, 200); assert.deepEqual(await va(), [['El duro', 2], ['La perra', 0]], 'al volver cuentan los de antes y los nuevos')
})

test('en el que todavía no ha empezado no se presenta nadie', async () => {
  const ana = await dentro('ana'); moneda.desde = enDias(3); moneda.hasta = enDias(9); const r = await ana('POST', { concurso: 'moneda', texto: 'El duro' }); assert.deepEqual([r.c, r.dice], [400, `Empieza el ${abre(moneda)}.`]); assert.deepEqual([(await publicos()).concursos[0].espera, await va()], [true, []])
  moneda.desde = enDias(-1); assert.ok(await presenta(ana, 'El duro'))
})

test('lo que se cambió en la administración antes de aplazarlo ya no vale', async () => {
  moneda.desde = enDias(5); moneda.hasta = enDias(20); const pon = (hasta, gano = null) => sql`insert into republica.concursos (id, hasta, gano) values ('moneda', ${hasta}, ${gano}) on conflict (id) do update set hasta = excluded.hasta, gano = excluded.gano`, sale = async () => { const { abierto, hasta, gano } = (await publicos()).concursos[0]; return [abierto, hasta, gano] }
  await pon(enDias(2)); assert.deepEqual(await sale(), [true, moneda.hasta, undefined], 'se cerraría sin haber vuelto'); await pon(enDias(-2), 'El duro'); assert.deepEqual(await sale(), [true, moneda.hasta, undefined], 'ni ha ganado nadie')
  const luego = enDias(30); await pon(luego); assert.deepEqual(await sale(), [true, luego, undefined], 'una fecha de después sí vale')
})

test('los que esperan van detrás de los que se votan y delante de los cerrados, y lo dicen', async () => {
  const { elAbierto } = await import('../src/lib/servidor/concursos.js'), de = (id, hasta, mas) => ({ id, hasta, abierto: true, ...mas }); assert.deepEqual(enOrden([de('cerrado', '2026-01-01', { abierto: false }), de('espera', '2027-01-02', { espera: true }), de('lejos', '2027-06-01')]).map(c => c.id), ['lejos', 'espera', 'cerrado'])
  moneda.desde = enDias(3); moneda.hasta = enDias(4); otro.hasta = enDias(300); assert.equal(elAbierto(CONCURSOS).id, 'otro', 'si se puede votar, aunque se cierre después')
  const c = { desde: '2027-01-18T00:00:00+01:00', hasta: '2027-02-07T23:59:59+01:00' }; assert.deepEqual([plazo(c), plazo({ ...c, espera: true })], ['hasta el domingo 7 de febrero', 'desde el lunes 18 de enero']); assert.equal(queEspera(c), 'Empieza el lunes 18 de enero.'); assert.equal(queEspera({ ...c, aplazado: true }), 'Aplazado. Se vuelve a votar el lunes 18 de enero.')
  assert.deepEqual([{}, { espera: true }, { espera: true, aplazado: true }, { aplazado: true }].map(sePresenta), [true, false, true, true]); assert.equal(concurso('moneda', [{ id: 'moneda', hasta: moneda.hasta, espera: true }]).espera, true)
})

test('el tuit para pedir el voto lleva la fecha y el enlace, y no menciona a nadie', () => {
  for (const c of DE_VERDAD) for (const espera of c.desde ? [undefined, true] : [undefined]) {
    const t = new URL(pideElVoto({ ...c, espera }, { id: 'a1b2c3d4e5f6', texto: 'La mía' })).searchParams.get('text'); assert.doesNotMatch(t, /@|undefined/, c.id); assert.ok(t.includes('«La mía»') && t.endsWith(`: https://republicadelsimcluster.tech/concursos/${c.id}/a1b2c3d4e5f6`), t); assert.match(t, espera ? /Se vota desde el / : /Se vota hasta el /)
  }
})

test('una candidatura ajena se enseña en X igual se la haya votado o no, sin mencionar a nadie y mientras se vota', () => {
  const x = { ...una, id: 'a1b2c3d4e5f6' }, de = (mas, c, todo) => pinta(Candidatura, { x: { ...x, ...mas }, c: { ...moneda, espera: undefined, ...c }, dentro: true, ...todo }).match(/href="(https:\/\/x\.com\/intent[^"]+)"/)?.[1]
  assert.ok(de()); for (const mas of [{ votada: true }, { votos: 9 }, { modera: true }]) assert.equal(de(mas), de(), 'el voto es secreto'); assert.equal(de({ mia: true }), undefined, 'para la tuya está pedir el voto'); assert.equal(de({}, {}, { cerrado: true }), undefined); assert.equal(de({ modera: true }, {}, { cerrado: true }), undefined)
  for (const c of DE_VERDAD) for (const espera of c.desde ? [undefined, true] : [undefined]) {
    const t = new URL(laEnsena({ ...c, espera }, { id: x.id, texto: 'ñ'.repeat(c.largo.max) })).searchParams.get('text'), [dice, enlace] = t.split(/(?=https:)/); assert.doesNotMatch(t, /@|undefined|[Hh]e votado|[Mm]i voto|[Vv]ota(d)? [«a]/, c.id); assert.equal(enlace, `https://republicadelsimcluster.tech/concursos/${c.id}/${x.id}?ajena`); assert.match(t, espera ? /Se vota desde el / : /Se vota hasta el /); assert.ok(pesa(dice) + 23 <= 280, `${pesa(dice) + 23}`)
  }
})

test('los concursos están bien puestos', () => {
  for (const c of DE_VERDAD) if (c.gano) assert.ok(!pegaEn(c, c.gano) && new Date(c.hasta) < new Date(), 'gano se apunta al cerrarse')
  for (const c of DE_VERDAD) { assert.match(c.id, /^[a-z]{1,20}$/); assert.ok(c.largo.min >= 3 && c.largo.max <= 80 && (c.imagenes ?? 0) <= 12 && (c.caras?.length ?? 0) <= (c.imagenes ?? 0)); assert.match(c.hasta, /^\d{4}-\d\d-\d\dT23:59:59\+0[12]:00$/); if (c.desde) { assert.match(c.desde, /^\d{4}-\d\d-\d\dT00:00:00\+0[12]:00$/); assert.ok(new Date(c.desde) < new Date(c.hasta)) } else assert.ok(!c.aplazado, 'hay que decir cuándo vuelve') }
  assert.equal(DE_VERDAD[0].id, 'moneda'); assert.equal(new Set(DE_VERDAD.map(c => c.id)).size, DE_VERDAD.length); assert.equal(cierra({ hasta: '2027-01-10T23:59:59+01:00' }), 'domingo 10 de enero')
})

test('las bases de un concurso dicen lo que se comprueba, y sus plantillas son como dicen', async () => {
  const { encargo, reglas } = await import('../src/lib/comun/bases.js'), { LADO } = await import('../src/lib/comun/imagenes.js'), lee = f => readFileSync(new URL(`../public/${f}`, import.meta.url)), bandera = `${lee('bandera.svg')}`, { LLAVES, CORONA, CAMPO, PUERTA, RED, NODOS, GRUESO } = await import('../src/lib/comun/escudo.js')
  for (const c of DE_VERDAD) {
    const t = encargo(c); assert.doesNotMatch(t, /undefined|null|NaN|\[object|false/)
    for (const dice of [c.titulo, c.pide, `de ${c.largo.min} a ${c.largo.max} caracteres`, `${PORQUE.max} caracteres como mucho`, `${cierra(c)} de ${c.hasta.slice(0, 4)}`, `/concursos/${c.id}`, ...c.encargo, ...reglas(c), ...c.imagenes ? [`${c.imagenes} como mucho`, `${LADO} px`] : []]) assert.ok(t.includes(dice), `el encargo de ${c.id} no dice «${dice}»`)
    for (const [, r] of t.matchAll(/https:\/\/republicadelsimcluster\.tech\/([^\s]+)/g)) assert.ok(existsSync(new URL(`../public/${r}`, import.meta.url)) || existsSync(new URL(`../src/app/${r.replace(`/${c.id}`, '/[concurso]')}/page.jsx`, import.meta.url)), `el encargo manda a /${r}, que no existe`)
    for (const [color] of t.matchAll(/#[0-9a-f]{6}\b/g)) assert.ok(bandera.includes(color), `la bandera no lleva ${color}`)
    for (const { id, mide } of c.plantillas ?? []) {
      const svg = `${lee(`plantillas/${id}.svg`)}`, png = await loadImage(lee(`plantillas/${id}.png`)); assert.ok(Math.max(...mide) <= LADO && t.includes(`/plantillas/${id}.svg`) && t.includes(`/plantillas/${id}.png`))
      assert.ok(svg.includes(`width="${mide[0]}" height="${mide[1]}" viewBox="0 0 ${mide.join(' ')}"`), `${id}.svg no mide ${mide}`); assert.deepEqual([png.width, png.height], mide, `${id}.png no mide lo mismo que su SVG: pasa «npm run plantillas»`)
      if (id === 'escudo') for (const d of [LLAVES, CORONA, CAMPO, PUERTA, RED, NODOS, GRUESO]) assert.ok(svg.includes(`"${d}"`) && bandera.includes(`"${d}"`), 'no es el escudo de la bandera'); else assert.match(svg, /<g id="guias">/)
      assert.doesNotMatch(svg.replace('http://www.w3.org/2000/svg', ''), /<script|<image|https?:/, `${id}.svg carga algo de fuera`)
    }
    for (const { id, mide } of c.ejemplo ?? []) { const f = await loadImage(lee(`plantillas/${id}.webp`)); assert.deepEqual([f.width, f.height], mide, id); assert.ok(t.includes(`/plantillas/${id}.webp`)) }
  }
  const dnia = DE_VERDAD.find(c => c.id === 'dnia'); assert.match(encargo(dnia), /Las imágenes: el anverso y el reverso, en ese orden\. 3 como mucho/); assert.ok(reglas(dnia).some(r => r.startsWith('Hay que poner el anverso y el reverso, en ese orden. Caben 3 imágenes.'))); assert.doesNotMatch(encargo(dnia), /o ninguna|Si quiero, haz también el reverso/); assert.match(encargo(moneda), /hasta 6 imágenes, o ninguna/)
  assert.doesNotMatch(encargo({ ...otro, encargo: ['Que rime.'] }), /im[aá]gen|plantilla|undefined/i, 'uno sin imágenes no habla de ellas')
  assert.match(encargo(moneda), /ya tengo un nombre o una idea/); assert.match(encargo({ ...otro, encargo: [] }), /ya tengo un texto o una idea/)
  assert.match(encargo(moneda), /hecho en el taller/); assert.doesNotMatch(encargo({ ...moneda, id: 'cartel' }), /taller de la web/, 'el taller solo dibuja dinero')
})

test('quien llega con la dirección de un concurso aplazado va a la lista, y ninguna redirección tapa uno abierto', async () => {
  const { default: config } = await import('../next.config.mjs'), r = (await config('phase-production-build').redirects()).filter(x => x.source.startsWith('/concursos'))
  assert.ok(r.some(x => x.source === '/concursos/lema')); for (const x of r) { assert.deepEqual([x.destination, x.permanent], ['/concursos', false]); assert.ok(!CONCURSOS.some(c => x.source.endsWith(`/${c.id}`)), `${x.source} está abierto: quita su línea de next.config.mjs`) }
})

test('los dibujos del taller recuerdan su nombre, y los nuevos sustituyen a los de antes sin tocar las imágenes subidas', () => {
  const subidas = n => Array.from({ length: n }, (_, i) => ({ url: `subida${i}` })), del = nombre => [1, 2, 3].map(n => ({ url: `${nombre}${n}`, nombre })), urls = l => l.map(i => i.url).join(' ')
  const [viejos, nuevos] = [del('Viejo'), del('Nuevo')], [a, b, c] = subidas(3)

  assert.equal(conOtroNombre(viejos, 'Viejo'), false); assert.equal(conOtroNombre(viejos, 'Nuevo'), true)
  assert.equal(conOtroNombre([a, ...nuevos, viejos[0]], 'Nuevo'), true, 'basta con uno'); assert.equal(conOtroNombre([a, b, c], 'Nuevo'), false, 'las subidas no llevan nombre'); assert.equal(conOtroNombre([], 'Nuevo'), false)

  assert.equal(urls(cambiaDibujos([], nuevos, 6)), 'Nuevo1 Nuevo2 Nuevo3'); assert.equal(urls(cambiaDibujos(viejos, nuevos, 6)), 'Nuevo1 Nuevo2 Nuevo3')
  assert.equal(urls(cambiaDibujos([a, b, c], nuevos, 6)), 'subida0 subida1 subida2 Nuevo1 Nuevo2 Nuevo3')
  assert.equal(urls(cambiaDibujos([...viejos, a, b, c], nuevos, 6)), 'Nuevo1 Nuevo2 Nuevo3 subida0 subida1 subida2', 'en el sitio de los de antes'); assert.equal(urls(cambiaDibujos([a, viejos[0], b, viejos[2]], nuevos, 6)), 'subida0 Nuevo1 Nuevo2 Nuevo3 subida1')
  assert.equal(urls(cambiaDibujos([viejos[0], ...subidas(5)], nuevos, 6)), 'Nuevo1 subida0 subida1 subida2 subida3 subida4', 'nunca pasa del tope, y las subidas se quedan todas'); assert.equal(urls(cambiaDibujos(subidas(6), nuevos, 6)), urls(subidas(6)))
})

// Lo que se ve. cartel lleva imágenes y plantillas, como el de la moneda, pero no va de dinero
const [{ Bases }, { Candidatura }, { Concurso }, { Cartel, Concursos }, { Presentarse }, { Pedido }, { Obra }] = await Promise.all(['concursos/Bases', 'concursos/Candidatura', 'concursos/Concurso', 'concursos/Concursos', 'concursos/Presentarse', 'concursos/Siguiente', 'perfil/Obra'].map(f => import(`../src/componentes/${f}.jsx`)))
const cartel = { ...moneda, id: 'cartel', titulo: 'El cartel', pide: 'Título del cartel', pasos: [], reglas: [], encargo: [] }, foto1 = `${'a'.repeat(24)}-300x140`, una = { id: 'x1', a: 'ana', ver: '/u/ana-1', texto: 'La cosa', votos: 2 }

test('el formulario solo pide imágenes si el concurso las lleva, y solo ofrece el taller en el de la moneda', () => {
  const [deMoneda, deOtro, deCartel, sinPlantillas] = [moneda, otro, cartel, { ...cartel, plantillas: undefined }].map(c => pinta(Presentarse, { c }))
  assert.doesNotMatch(deOtro, /im[aá]gen|diseño|taller|plantilla|nombre|undefined|NaN|fieldset|type="file"/i); assert.match(deOtro, /El texto, hasta 80 caracteres\. Una IA/)
  assert.match(deCartel, /hasta 6 imágenes.+type="file".+¿No tienes ninguna\? <a href="#plantillas">Baja una plantilla<\/a><\/p>/); assert.doesNotMatch(deCartel, /taller|nombre/i)
  assert.match(sinPlantillas, /type="file"/); assert.doesNotMatch(sinPlantillas, /¿No tienes ninguna/, 'sin taller ni plantillas no hay nada que ofrecer')
  assert.match(pinta(Presentarse, { c: { ...cartel, caras: ['anverso', 'reverso'] } }), /\(anverso y reverso, hasta 6 imágenes\).+type="file".+Pon el anverso y el reverso<\/label>/); assert.match(deCartel, /Elige imágenes o suéltalas aquí/)
  assert.match(deMoneda, /type="file".+Dibújalas en el taller<\/button> o <a href="#plantillas">baja una plantilla<\/a>.+El nombre, hasta 24 caracteres\. Las imágenes tienen que ser tuyas\. Una IA/)
})

test('lo que no lleva imágenes solo se enseña como una moneda en el concurso de la moneda', () => {
  for (const [c, si] of [[moneda, true], [otro, false], [cartel, false]]) assert.equal(pinta(Candidatura, { x: una, c }).includes('<canvas'), si, `la papeleta de ${c.id}`)
  assert.match(pinta(Candidatura, { x: { ...una, imagenes: [foto1] }, c: cartel }), /\/api\/disenos\//)

  CONCURSOS.push(cartel); try {
    const [, ...carteles] = pinta(Concursos).split('<li class="cartel'); assert.deepEqual(carteles.map(b => b.includes('<canvas')), [true, false, false]); for (const b of carteles) assert.match(b, /<div class="vitrina[^"]*">(?!<\/div>)/, 'en la lista ninguna vitrina se queda vacía')
    const obra = (id, mas) => pinta(Obra, { g: { a: 'ana' }, todo: { concursos: [{ id, candidaturas: [{ ...una, ...mas }] }] } })
    for (const [id, si] of [['moneda', true], ['otro', false], ['cartel', false]]) { assert.equal(obra(id).includes('<canvas'), si, `el perfil, con ${id}`); assert.match(obra(id), /La cosa.+2 votos/) }
    assert.match(obra('cartel', { imagenes: [foto1] }), /<img[^>]+\/api\/disenos\//)
  } finally { CONCURSOS.pop() }
})

test('en la papeleta de uno aplazado no hay casillas, y la tuya sigue marcada', () => {
  const c = { ...moneda, espera: true, aplazado: true, desde: '2027-01-18T00:00:00+01:00' }, de = mas => pinta(Candidatura, { x: { ...una, ...mas }, c, dentro: true }); assert.doesNotMatch(de(), /<button|Votar|Tu voto/); assert.match(de(), /<b>2<\/b> votos/)
  assert.match(de({ votada: true }), /<p class="votar puesto">.+Tu voto<\/p>/); assert.doesNotMatch(de({ votada: true }), /<button/); assert.match(de({ mia: true }), /<button.+Retirar/); assert.match(pinta(Candidatura, { x: una, c: { ...c, espera: undefined }, dentro: true }), /<button.+Votar/, 'al volver, sí')
})

test('en el cartel, votar y presentarse son dos botones, y cada uno lleva a su sitio', () => {
  const de = (candidaturas, mas, abierto = true) => [...pinta(Cartel, { c: { ...moneda, espera: undefined, aplazado: undefined, ...mas }, de: candidaturas && { id: 'moneda', abierto, candidaturas }, avisos: [] }).matchAll(/<a class="boton[^>]+href="\/concursos\/moneda([^"]*)">([^<]+)</g)].map(m => m[2] + m[1])
  const votar = 'Votar#papeleta', como = 'Ver cómo va#papeleta', presentarse = 'Presentarse#presentarse', mia = { ...una, id: 'x2', mia: true }, luego = { espera: true, desde: '2027-01-18T00:00:00+01:00' }
  assert.deepEqual(de(), [votar, presentarse], 'mientras carga'); assert.deepEqual(de([una]), [votar, presentarse]); assert.deepEqual(de([]), [presentarse], 'sin nadie no hay a quién votar')
  assert.deepEqual(de([{ ...una, votada: true }]), [como, presentarse]); assert.deepEqual(de([una, mia]), [votar]); assert.deepEqual(de([mia]), [como], 'nadie vota la suya'); assert.deepEqual(de([una], {}, false), ['Ver cómo quedó'])
  for (const [mas, si] of [[{ ...luego, aplazado: true }, true], [luego, false], [{}, false]]) assert.equal(pinta(Cartel, { c: { ...moneda, espera: undefined, aplazado: undefined, ...mas }, de: { id: 'moneda', abierto: true, candidaturas: [una] }, avisos: [] }).includes('data-aplazado'), si, 'solo el aplazado va en gris')
  assert.deepEqual(de([una], { ...luego, aplazado: true }), ['Ver las candidaturas#papeleta']); assert.deepEqual(de([], { ...luego, aplazado: true }), [presentarse]); assert.deepEqual(de([], luego), ['Ver las bases#bases'])
  const pagina = pinta(Concurso, { id: 'moneda' }) + pinta(Presentarse, { c: moneda }); for (const id of ['papeleta', 'presentarse', 'bases']) assert.equal(pagina.split(` id="${id}"`).length, 2, `en la página no está #${id}, o está dos veces`)
})

test('un concurso que se pide: quién lo pide, cuántas firmas lleva y qué puede hacer cada cual', () => {
  const i = { id: 'i1', a: 'ana', ver: '/u/ana-1', texto: 'Un concurso para el himno', firmas: 2, ultimas: [] }, de = mas => pinta(Pedido, { i: { ...i, ...mas }, dentro: true })
  assert.match(de(), /<h3>El himno<\/h3><p>Lo pide <a href="\/u\/ana-1">@ana<\/a>, con 2 firmas\.<\/p>.+>Firmar<\/button>/); assert.doesNotMatch(de(), /Retirar|Quitar|intent/); assert.match(de({ firmas: 0, ver: undefined }), /<p>Lo pide @ana\.<\/p>/)
  assert.match(de({ firmada: true }), /intent\/post.+Quitar mi firma/); assert.match(de({ mia: true, firmas: 1 }), /<p>Lo pides tú, con 1 firma\.<\/p>.+intent\/post.+Retirar/); assert.doesNotMatch(de({ mia: true }), />Firmar</, 'nadie firma lo suyo'); assert.match(de({ modera: true }), />Firmar<.+Retirar/)
  assert.match(decodeURIComponent(de({ mia: true }).replaceAll('+', ' ')), /«El himno»\n\nSe firma aquí: https:\/\/republicadelsimcluster\.tech\/concursos#siguiente/)
})

test('las bases de uno que no va de dinero no hablan de billetes ni del taller', () => {
  const deCartel = pinta(Bases, { c: cartel }), deOtro = pinta(Bases, { c: { ...otro, pasos: [], encargo: [] } })
  assert.match(deCartel, /<h3>Un ejemplo<\/h3><p>El tuyo no tiene/); assert.doesNotMatch(deCartel, /billetes de ejemplo|taller/); assert.match(deCartel, /Lleva las reglas, las medidas, las plantillas y cómo/)
  assert.match(deOtro, /Lleva las reglas y cómo/); assert.match(pinta(Bases, { c: moneda }), /Un ejemplo de serie.+Está hecho en el taller de esta página\. El tuyo.+de ocho billetes de ejemplo/)
})
