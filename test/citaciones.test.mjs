// Las citaciones: qué lleva el papel, a quién no hace falta citar y qué se enseña de cada persona
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { loadImage } from '@napi-rs/canvas'
import * as almacen from '../desarrollo/almacen.mjs'
import { acepta, pega } from '../desarrollo/pega.mjs'
import { sql, todo, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), { cita, comoEsta, imagenDeCita, motivo, MOTIVOS, rutaDeCita } = await import('../src/lib/comun/citaciones.js'), { ARTICULOS } = await import('../src/lib/comun/constitucion.js'), { TEXTOS } = await import('../src/componentes/constitucion/articulos.jsx')
const { Cedula } = await import('../src/componentes/citaciones/Cedula.jsx'), { Citar } = await import('../src/componentes/citaciones/Citar.jsx'), { Citacion } = await import('../src/componentes/citaciones/Citacion.jsx'), pagina = await import('../src/app/citaciones/[a]/page.jsx'), { GET: dibuja } = await import('../src/app/citaciones/[a]/papel.png/route.js'), { POST: cuenta } = await import('../src/app/api/citaciones/route.js'), x = await import('../src/app/api/x/route.js'), vuelve = await import('../src/app/api/x/vuelve/route.js')
console.log = () => {}; console.error = () => {} // lo que se gasta y lo que falla
beforeEach(async () => { almacen.vacia(); await vacia(); Object.assign(pega, { sinRed: false, entradas: 0, perfiles: {}, fichas: {} }) })

const clave = a => createHash('md5').update(a).digest('hex'), texto = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), que = (a, por) => ({ params: Promise.resolve({ a }), searchParams: Promise.resolve({ por }) })
const GENTE = [{ a: 'Ana', j: true, ver: '/u/Ana-x?v=1' }, { a: 'berto', ver: '/u/berto-x?v=1' }], amarillos = h => [...h.matchAll(/class="boton ?"[^>]*>([^<]+)/g)].map(m => m[1])

test('el tuit nombra a esa persona sin empezar por su arroba, dice el motivo y lleva a su papel', () => {
  const t = id => new URL(cita('carla', id)).searchParams.get('text'); assert.match(t('viernes'), /^Se cita a @carla en el Registro Civil.+\n\nMotivo: desplegar un viernes por la tarde\.\n\nhttps:\/\/\S+\/citaciones\/carla\?por=viernes$/)
  assert.match(t(), /Motivo: andar por X sin DNIA\.\n\n\S+\/citaciones\/carla$/); for (const id of Object.keys(MOTIVOS)) assert.ok(t(id).length <= 280, `${id} no cabe en un tuit`)
})

test('el motivo es uno de los que hay, y no se puede escribir otro en la dirección', async () => {
  for (const v of [undefined, null, '', 'una cosa fea', '__proto__', 'constructor', ['viernes', 'x']]) assert.equal(motivo(v), 'dnia')
  assert.deepEqual([rutaDeCita('ana', 'x'), rutaDeCita('ana', 'demo'), imagenDeCita('ana', 'demo'), imagenDeCita('ana')], ['/citaciones/ana', '/citaciones/ana?por=demo', '/citaciones/ana/papel.png?por=demo', '/citaciones/ana/papel.png'])
  assert.doesNotMatch(JSON.stringify(await pagina.generateMetadata(que('ana', 'una cosa fea'))), /fea/)
})

test('el papel dice lo que dice la Constitución', () => {
  const h = texto(pinta(Cedula, { a: 'carla', por: 'demo' })), { n } = ARTICULOS.find(x => x.id === 'nacionalidad'); assert.ok(h.includes(TEXTOS.nacionalidad.dice[0]), 'si cambia el artículo, cambia el papel'); assert.match(h, new RegExp(`Artículo ${n} `)); assert.match(h, /Se cita a @carla .*Enseñar una demo.*Urgente/)
  assert.match(pinta(Cedula, { a: null, por: 'dnia' }), /class="lapiz">@quien_falte/); assert.match(texto(pinta(Cedula, { a: 'ana', por: 'dnia', dentro: true })), /Su cuenta de X Compareció/, 'sin plazo ni fecha: de cuándo entró no se guarda nada')
})

test('a quien ya ha entrado con X no se le cita, y a quien solo está en la lista, sí', () => {
  const h = de => pinta(Citar, { gente: GENTE, de }); assert.deepEqual(['ANA', 'Berto', 'carla', null].map(a => comoEsta(a, GENTE).esta), ['dentro', 'lista', 'nada', 'nada'])
  assert.match(h('ana'), /@Ana ya ha comparecido/); assert.match(h('ana'), /<button[^>]*disabled[^>]*>Citar en X/); assert.doesNotMatch(h('ana'), /x\.com\/intent/)
  assert.match(h('berto'), /le falta entrar con X/); assert.match(h('berto'), /href="https:\/\/x\.com\/intent[^"]+" target="_blank" rel="noopener">Citar en X/); assert.match(h('carla'), /intent\/post/)
  assert.match(h(''), /disabled/); assert.match(h('no es eso'), /Eso no es una arroba/); assert.doesNotMatch(h('no es eso'), /intent\/post/)
})

test('quien la recibe tiene un botón amarillo para entrar, y si ya entró, para citar a otra persona', () => {
  const h = (a, g = GENTE) => pinta(Citacion, { a, por: 'dnia', ...comoEsta(a, g) }); assert.deepEqual(amarillos(h('carla')), ['Entrar con X']); assert.match(h('carla'), /href="\/api\/x\?cita=dnia"/, 'para contar que ha entrado por ella'); assert.match(h('carla'), /¿Eres @carla\?/); assert.match(h('berto'), /Ya estás en la lista/)
  assert.deepEqual(amarillos(h('ana')), ['Citar a otra persona']); assert.match(h('ana'), /Compareció/); assert.doesNotMatch(h('ana'), /\/api\/x|Urgente/)
})

test('la página no dice que alguien está si se ha quitado del mapa, ni sale en los buscadores', async () => {
  await L.entra('ana', null, clave('ana')); const esta = async () => (await pagina.default(que('ana'))).props.esta; assert.equal(await esta(), 'dentro'); await L.muestra('ana', clave('ana'), false); assert.equal(await esta(), 'nada')
  const c = await pagina.generateMetadata(que('ana', 'demo')); assert.deepEqual(c.robots, { index: false }); assert.deepEqual([c.openGraph.title, c.openGraph.images[0].url], ['Se cita a @ana en el Registro Civil', '/citaciones/ana/papel.png?por=demo'])
  for (const a of ['a b', '@ana', '%3Cb%3E', 'dieciseis_letras']) { await assert.rejects(pagina.default(que(a)), /404/, a); assert.deepEqual(await pagina.generateMetadata(que(a)), {}) }
})

test('la imagen que enseña X mide lo que pide, no llama a nadie y no dice quién está en la lista', async t => {
  const { fetch } = globalThis; globalThis.fetch = () => assert.fail('no hay que pedir la foto de nadie'); t.after(() => { globalThis.fetch = fetch }); const pide = (a, por = '') => dibuja(new Request(`https://ejemplo.test/citaciones/${a}/papel.png${por}`), { params: Promise.resolve({ a }) })
  await L.entra('ana', null, clave('ana')); const r = await pide('ana', '?por=favor'), b = Buffer.from(await r.arrayBuffer()), i = await loadImage(b); assert.deepEqual([r.status, r.headers.get('content-type'), r.headers.get('x-robots-tag'), i.width, i.height], [200, 'image/png', 'noindex', 1200, 630])
  await L.muestra('ana', clave('ana'), false); assert.ok(b.equals(Buffer.from(await (await pide('ana', '?por=favor')).arrayBuffer()))); assert.equal((await pide('a%20b')).headers.get('location'), 'https://ejemplo.test/og.png')
})

const WEB = 'https://ejemplo.test', cuantas = async () => (await sql`select motivo, sum(citas)::int as citas, sum(entran)::int as entran from republica.citaciones group by 1 order by 1`).map(f => [f.motivo, f.citas, f.entran])
const cuentaUna = async (datos, mas = {}) => (await cuenta(new Request(`${WEB}/api/citaciones`, { method: 'POST', headers: { host: 'ejemplo.test', origin: WEB, 'x-real-ip': '203.0.113.7', ...mas }, body: typeof datos === 'string' ? datos : JSON.stringify(datos) }))).status
test('de cada citación solo se cuenta el motivo: ni a quién, ni quién, ni desde dónde', async () => {
  assert.deepEqual([await cuentaUna({ por: 'viernes', a: 'carla' }), await cuentaUna({ por: 'viernes' }), await cuentaUna({ por: 'demo' })], [200, 200, 200]); assert.deepEqual(await cuantas(), [['demo', 1, 0], ['viernes', 2, 0]])
  const guardado = await todo(); assert.ok(!guardado.includes('carla')); assert.ok(!guardado.includes('203.0.113.7')); assert.deepEqual((await sql`select column_name as c from information_schema.columns where table_schema = 'republica' and table_name = 'citaciones' order by ordinal_position`).map(f => f.c), ['dia', 'motivo', 'citas', 'entran'])
})

test('no se cuenta lo que llega de otra web, un motivo que no existe, con los cambios parados ni más de 50 al día por conexión', async () => {
  for (const origin of ['http://malo', '']) assert.equal(await cuentaUna({ por: 'demo' }, { origin }), 403); for (const d of [{}, { por: 'una cosa fea' }, { por: 'constructor' }, { por: ['demo'] }, 'null', '{']) assert.equal(await cuentaUna(d), 400)
  await sql`update republica.estado set abierta = false`; assert.equal(await cuentaUna({ por: 'demo' }), 503); await sql`update republica.estado set abierta = true`; assert.deepEqual(await cuantas(), [])
  const l = []; for (let i = 0; i < 51; i++) l.push(await cuentaUna({ por: 'demo' })); assert.deepEqual(l, [...Array(50).fill(200), 429]); assert.equal(await cuentaUna({ por: 'demo' }, { 'x-real-ip': '203.0.113.8' }), 200); assert.deepEqual(await cuantas(), [['demo', 51, 0]])
})

test('quien entra con X desde su papel cuenta una vez, la primera, y con el motivo del papel', async () => {
  const sale = async cita => { const r = await x.GET(new Request(`${WEB}/api/x${cita}`, { headers: { host: 'ejemplo.test' } })); return [r.headers.get('location'), r.headers.get('set-cookie').split(';')[0]] }
  const entra = async (a, cita, cambia = c => c) => { const [va, galleta] = await sale(cita), r = await vuelve.GET(new Request(acepta(va, a), { headers: { host: 'ejemplo.test', cookie: cambia(galleta) } })); return r.headers.get('location') }
  assert.match((await sale('?cita=viernes'))[1], /^x=[0-9a-f]{32}\.[\w-]{43}\.viernes$/); for (const cita of ['', '?cita=', '?cita=nada', '?cita=a;b']) assert.match((await sale(cita))[1], /^x=[0-9a-f]{32}\.[\w-]{43}$/)
  assert.equal(await entra('ana', '?cita=viernes'), '/#x=bien'); assert.deepEqual(await cuantas(), [['viernes', 0, 1]]); await entra('ana', '?cita=viernes'); await entra('berto', ''); await entra('carla', '', c => `${c}.nada`); assert.deepEqual(await cuantas(), [['viernes', 0, 1]], 'ni otra vez, ni sin papel, ni con un motivo inventado')
  await L.apunta('dani'); assert.equal(await entra('dani', '?cita=demo'), '/#x=bien'); assert.deepEqual(await cuantas(), [['demo', 0, 1], ['viernes', 0, 1]], 'quien estaba en la lista sin haber entrado también cuenta'); assert.equal((await L.todas()).length, 4)
})
