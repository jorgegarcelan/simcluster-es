// El Boletín Oficial: qué sale en cada número, qué no sale nunca y qué direcciones tiene
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as almacen from '../desarrollo/almacen.mjs'
import { vacia } from './base.mjs'
import { pinta } from './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), { cercanos, deLaRuta, elNumero, fechaDe, rutaDelNumero, salieron } = await import('../src/lib/comun/boletin.js'), { numero } = await import('../src/lib/comun/panel.js')
const { Boletin } = await import('../src/componentes/boletin/Boletin.jsx'), hoy = await import('../src/app/boletin/page.jsx'), pagina = await import('../src/app/boletin/[n]/page.jsx')
beforeEach(async () => { almacen.vacia(); await vacia() })

const HOY = Date.UTC(2026, 11, 30, 12), dia = (n, h = 12) => new Date(Date.UTC(2026, 11, n, h)).toISOString(), clave = a => createHash('md5').update(a).digest('hex'), ver = a => `/u/${a}-x?v=1`
const GENTE = [{ a: 'ana', ver: ver('ana'), p: '28', k: 'Inspectora de Pestañas' }, { a: 'Berto', ver: ver('Berto'), p: '00', e: 'PT', k: 'Notario de Capturas', t: dia(29) }, { a: 'carla', ver: ver('carla'), p: '41', t: dia(30) }]
const DATOS = { gente: GENTE, embajadas: [{ e: 'PT', t: dia(29), abrio: 'berto' }, { e: 'CH', t: dia(29) }], ideas: [{ id: 'i1', a: 'ana', ver: ver('ana'), texto: 'Que haya siesta.', t: dia(29), firmas: 3, ultimas: ['berto'] }], concursos: [{ id: 'moneda', candidaturas: [{ id: 'c1', a: 'berto', ver: ver('berto'), texto: 'El duro', votos: 7, t: dia(30) }] }] }
const sale = (n, d = DATOS) => elNumero(n, d, HOY), lee = (n, d) => pinta(Boletin, { x: sale(n, d), salio: salieron(GENTE), ultimo: 4 }).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('cada número lleva lo de su día, y quien no tiene fecha sale en el primero', () => {
  assert.deepEqual([1, 2, 3, 4].map(n => sale(n).altas.map(a => a.a)), [['ana'], [], ['Berto'], ['carla']]); assert.deepEqual([1, 2, 3, 4].map(n => [sale(n).personas, sale(n).vacias, sale(n).abierto]), [[1, 51, false], [1, 51, false], [2, 51, false], [3, 50, true]])
  const tres = sale(3); assert.deepEqual(tres.embajadas, [{ e: 'PT', de: { a: 'Berto', ver: ver('Berto') } }], 'la que abrió alguien que ya no está en el mapa no sale'); assert.deepEqual(tres.ideas.map(i => [i.texto, i.de.a]), [['Que haya siesta.', 'ana']]); assert.deepEqual(sale(4).candidaturas.map(c => [c.texto, c.concurso, c.de.a]), [['El duro', 'moneda', 'Berto']])
  assert.deepEqual(salieron(GENTE), { ana: 1, berto: 3, carla: 4 })
  assert.deepEqual(elNumero(4, { ...DATOS, gente: [{ ...GENTE[2], t: dia(29, 23) }] }, HOY).altas.length, 1, 'cuenta el día de aquí, no el del servidor')
})

test('no dice nada de los votos ni de quién firma', () => { const todo = JSON.stringify([1, 2, 3, 4].map(n => sale(n))); assert.doesNotMatch(todo, /votos|firmas|ultimas/); for (const n of [3, 4]) assert.doesNotMatch(lee(n), /\bvotos?\b|\b7\b/) })

test('la página: los apartados que tienen algo, numerados, y lo que falta por pasar', () => {
  assert.match(lee(3), /Núm\. 3 Martes, 29 de diciembre de 2026/); assert.match(lee(3), /I\. Altas en el padrón Se da de alta a @Berto , que vive fuera, en .+ II\. Nombramientos Se nombra a @Berto Notario de Capturas \. No consta que nadie lo haya pedido\. III\. Relaciones exteriores .+ IV\. Disposiciones .+«Que haya siesta\.» V\. Anuncios Quedan 51 provincias/); assert.match(lee(3), /El país cierra el día con 2 personas\. cve: BOS-2026-3 Verificable en \S+\/boletin\/3 Núm\. 2 Núm\. 4/)
  assert.match(lee(4), /I\. Altas en el padrón .+@carla , que vive en .+ II\. Concursos/, 'sin nadie con cargo no hay nombramientos'); assert.match(lee(4), /El país va por 3 personas, y el día no ha acabado/)
  assert.match(lee(2), /Ese día no pasó nada/); assert.match(pinta(Boletin, { x: sale(4, { gente: [], embajadas: [], ideas: [], concursos: [] }), salio: {}, ultimo: 4 }), /Hoy no ha pasado nada todavía/)
  const muchas = lee(4, { ...DATOS, gente: Array.from({ length: 20 }, (_, i) => ({ a: `n${i}`, ver: ver(`n${i}`), p: '08', t: dia(30) })) }); assert.match(muchas, /Y 8 más/); assert.match(muchas, /@n19/, 'las que no caben se despliegan, pero están')
})

test('las direcciones: el de hoy, los que han salido y nada más', async () => {
  assert.deepEqual(['1', '4', '5', '0', '01', '-1', '1.5', 'x', '', '9999999'].map(v => deLaRuta(v, 4)), [1, 4, null, null, null, null, null, null, null, null]); assert.equal(rutaDelNumero(3), '/boletin/3'); assert.deepEqual([1, 2, 60].map(n => numero(new Date(fechaDe(n)))), [1, 2, 60])
  assert.deepEqual(cercanos(4, 4), [4, 3, 2, 1]); assert.deepEqual(cercanos(1, 30), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]); assert.deepEqual(cercanos(30, 30), [30, 29, 28, 27, 26, 25, 24, 23, 22, 21]); assert.ok(cercanos(15, 30).includes(15) && cercanos(15, 30).length === 10)
  await L.entra('ana', null, clave('ana')); await L.entra('berto', null, clave('berto')); await L.muestra('berto', clave('berto'), false)
  const { props } = await hoy.default(); assert.deepEqual([props.x.altas.map(a => a.a), props.x.n, props.salio], [['ana'], props.ultimo, { ana: props.ultimo }], 'quien se quita del mapa no sale'); const cabeza = n => pagina.generateMetadata({ params: Promise.resolve({ n }) }), abre = n => pagina.default({ params: Promise.resolve({ n }) })
  assert.equal((await abre('1')).props.x.n, 1); assert.match((await cabeza('1')).title, /número 1/); assert.equal((await cabeza('1')).openGraph.images[0].url, '/boletin/1/portada.png'); assert.equal((await hoy.generateMetadata()).openGraph.images[0].url, `/boletin/${props.ultimo}/portada.png`); assert.doesNotMatch(JSON.stringify(await cabeza('1')), /\bana\b/); for (const v of ['0', String(props.ultimo + 1), 'hoy']) { await assert.rejects(abre(v), e => /404/.test(e.digest)); assert.deepEqual(await cabeza(v), {}) }
})

test('la portada enseña a la gente en filas enteras, la más reciente delante, y lo último de cada clase', async () => {
  const { Ahora } = await import('../src/componentes/portada/Ahora.jsx'), t = i => new Date(Date.now() - (60 - i) * 6e4).toISOString(), gente = Array.from({ length: 27 }, (_, i) => ({ a: `demo_${i}`, ver: `/u/demo_${i}`, p: '28', t: t(i), k: `Cargo ${i}` }))
  const datos = { pais: { gente, embajadas: [{ e: 'PT', abrio: 'demo_3', t: t(3) }] }, ideas: [{ id: 'i1', a: 'demo_4', ver: '/u/demo_4', t: t(4), texto: 'Una siesta oficial' }, { id: 'i0', a: 'demo_1', t: t(1), texto: 'La más antigua' }], concursos: [{ id: 'moneda', candidaturas: [{ id: 'c1', a: 'demo_5', ver: '/u/demo_5', t: t(5), texto: 'El duro' }] }], g: null }
  const fotos = h => [...h.matchAll(/aria-label="@(demo_\d+)/g)].map(m => m[1]), fuera = pinta(Ahora, datos), dentro = pinta(Ahora, { ...datos, g: { a: 'DEMO_26' } })
  assert.equal(fotos(fuera).length, 19, 'con tu hueco hacen dos filas de diez'); assert.equal(fotos(dentro).length, 20); assert.equal(fotos(dentro)[0], 'demo_26'); assert.match(fuera, /Tu foto/); assert.doesNotMatch(dentro, /Tu foto/); assert.match(dentro, /class="mia"/)
  for (const dice of ['Ya somos 27', 'embajada en Portugal', 'Una siesta oficial', 'El duro', 'como Cargo 26']) assert.ok(fuera.includes(dice), dice); assert.ok(!fuera.includes('La más antigua'), 'de cada clase, la última')
  assert.equal(pinta(Ahora, { ...datos, pais: { gente: [], embajadas: [] } }), '', 'sin gente no sale'); assert.doesNotMatch(pinta(Ahora, { ...datos, ideas: null }), /Ya somos/, 'mientras llega, el hueco')
})
