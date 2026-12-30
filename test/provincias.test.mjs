// Las páginas de las provincias: las cuentas de cada una, qué se ve con gente y sin nadie, y la imagen que enseña X
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as almacen from '../desarrollo/almacen.mjs'
import { vacia } from './base.mjs'
import { pinta } from './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), { caja, cartel, cuantos, enCartel, enOrden, historia, provincia } = await import('../src/lib/comun/provincia.js'), { IDS } = await import('../src/lib/comun/panel.js'), { PROVINCIAS, rutaDe } = await import('../src/lib/comun/provincias.js')
const { Provincia } = await import('../src/componentes/provincias/Provincia.jsx'), { Provincias } = await import('../src/componentes/provincias/Provincias.jsx'), pagina = await import('../src/app/provincias/[p]/page.jsx'), { GET: dibuja } = await import('../src/app/provincias/[p]/cartel.png/route.js')
beforeEach(async () => { almacen.vacia(); await vacia() })

const HOY = Date.UTC(2026, 11, 30, 12), dia = n => new Date(Date.UTC(2026, 11, n, 12)).toISOString(), clave = a => createHash('md5').update(a).digest('hex')
const vive = (a, p, mas) => ({ a, p, k: `Cargo de ${a}`, j: true, t: dia(28), ver: `/u/${a}-x?v=1`, ...mas }), varias = (n, p, mas) => Array.from({ length: n }, (_, i) => vive(`p${p}${i}`, p, mas))
const una = (p, todas) => pinta(Provincia, { p, gente: todas.filter(g => g.p === p), hay: cuantos(todas), total: todas.length, ahora: HOY }), sinEtiquetas = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('son las 52, con las que tienen gente delante y las demás por su nombre', () => {
  assert.equal(IDS.length, 52); assert.ok(!IDS.includes('00')); for (const p of IDS) assert.ok(PROVINCIAS[p], p)
  const hay = cuantos([...varias(2, '08'), ...varias(3, '28'), ...varias(2, '41'), vive('lejos', '00', { e: 'PT' }), { a: 'sin' }]); assert.deepEqual(hay, { '08': 2, 28: 3, 41: 2 }, 'quien vive fuera o no ha dicho dónde no cuenta')
  const l = enOrden(hay); assert.equal(l.length, 52); assert.deepEqual(l.slice(0, 3).map(x => [x.p, x.n, x.puesto]), [['28', 3, 1], ['08', 2, 2], ['41', 2, 2]], 'con la misma gente, el mismo puesto')
  const vacias = l.slice(3).map(x => PROVINCIAS[x.p][1]); assert.deepEqual(vacias, vacias.toSorted((a, b) => a.localeCompare(b, 'es', { numeric: true })))
})

test('la caja de cada provincia cabe en el mapa y encierra su forma', () => {
  for (const p of IDS) { const c = caja(p); assert.ok(c.w > 1 && c.h > 1 && c.w < 330 && c.x >= -2 && c.x + c.w < 1002, p); assert.equal(caja(p), c, 'se calcula una vez') }
})

test('lo que se cuenta de una: puesto, pique, cuánta gente ha llegado hoy y las de al lado', () => {
  const todas = [...varias(3, '28'), vive('nueva', '28', { t: dia(30) }), ...varias(2, '45')], x = provincia('28', todas.filter(g => g.p === '28'), cuantos(todas), HOY)
  assert.deepEqual([x.n, x.puesto, x.derbi.rival, x.derbi.suyos, x.hoy, x.vacias], [4, 1, '45', 2, 1, 50]); assert.equal(x.vecinas.length, 6); assert.ok(!x.vecinas.some(v => v.p === '28')); assert.equal(x.vecinas.find(v => v.p === '45').n, 2)
  const sola = provincia('28', varias(1, '28'), { 28: 1 }, HOY); assert.equal(sola.derbi, null, 'sin nadie más no hay pique')
  const nadie = provincia('44', [], { 28: 1 }, HOY); assert.deepEqual([nadie.n, nadie.hoy, nadie.historia, nadie.vacias], [0, 0, [], 51])
})

test('la historia: la primera persona, los números redondos y la última, sin decir quién la estrenó', () => {
  const dice = n => historia(varias(n, '28')).map(h => `${h.que} ${h.n}`)
  assert.deepEqual([dice(0), dice(1), dice(2), dice(5), dice(12)], [[], ['primera 1'], ['primera 1', 'ultima 2'], ['primera 1', 'redondo 5'], ['primera 1', 'redondo 5', 'redondo 10', 'ultima 12']])
  assert.equal(new Date(historia([vive('ana', '28', { t: undefined })])[0].t).toISOString().slice(0, 10), '2026-12-27', 'las primeras personas no tienen fecha: van en el primer día')
  assert.doesNotMatch(una('28', varias(3, '28')), /estrena/, 'de quién llegó antes a la provincia no se guarda nada')
})

test('la página, con gente: el censo con sitios libres, el pique, el cartel y lo que falta', () => {
  const h = una('28', [...varias(3, '28'), vive('nadia', '28', { k: null, j: false }), ...varias(2, '45')]), t = sinEtiquetas(h)
  assert.match(t, /RAMdrid Madrid\. De Madrid al swap\./); assert.match(t, /Personas 4 Puesto 1\.º/); assert.match(t, /4 de 6/); assert.equal(h.match(/Sitio libre/g).length, 4, 'hasta llenar la columna')
  assert.match(t, /Tokenledo viene detrás, a 2 personas/); assert.match(h, /href="\/provincias\/45"/); assert.match(h, /src="\/provincias\/28\/cartel\.png\?v=4-45-2"/); assert.match(t, /Sin cargo 1 Sin entrar con X 1 Al frente Vacante/); assert.doesNotMatch(t, /Sospechoso/)
  assert.match(sinEtiquetas(una('28', varias(1, '28'))), /Todo en regla\. Sospechoso\./); assert.equal(una('28', varias(40, '28')).match(/Sitio libre/g).length, 1, 'siempre cabe alguien más')
})

test('la página, sin nadie: se busca a la primera persona', () => {
  const h = una('44', varias(2, '28')), t = sinEtiquetas(h); assert.match(t, /404 Teruel Teruel\./); assert.match(t, /Se busca a la primera persona/); assert.match(t, /Buscar a alguien de Teruel/); assert.match(t, /baja de 51 a 50/); assert.doesNotMatch(t, /Quién vive aquí|Así sale en X/)
  const todas = sinEtiquetas(pinta(Provincias, { hay: { 28: 2 } })); assert.match(todas, /1 con gente y 51 por estrenar/); assert.match(todas, /RAMdrid Viven 2 personas Puesto 1/); assert.match(todas, /404 Teruel Se busca a alguien/)
  assert.match(sinEtiquetas(pinta(Provincias, { hay: {} })), /Las 52 están por estrenar/); assert.match(sinEtiquetas(pinta(Provincias, { hay: Object.fromEntries(IDS.map(p => [p, 1])) })), /Hay gente en las 52/)
})

test('la dirección lleva el código, y lo que no es una provincia no tiene página', async () => {
  const abre = p => pagina.default({ params: Promise.resolve({ p }) }), cabeza = p => pagina.generateMetadata({ params: Promise.resolve({ p }) }); assert.equal(rutaDe('28'), '/provincias/28')
  for (const v of ['00', '99', 'madrid', '__proto__', 'constructor', '']) { await assert.rejects(abre(v), e => /404/.test(e.digest), v); assert.deepEqual(await cabeza(v), {}) }
  let c = await cabeza('28'); assert.deepEqual([c.openGraph.title, c.openGraph.images[0].url], ['En RAMdrid se busca a la primera persona', '/provincias/28/cartel.png?v=0'])
  await L.entra('ana', null, clave('ana')); await L.situa('ana', clave('ana'), '28'); await L.entra('berto', null, clave('berto')); await L.situa('berto', clave('berto'), '28'); await L.muestra('berto', clave('berto'), false)
  c = await cabeza('28'); assert.deepEqual([c.openGraph.title, c.openGraph.images[0].url], ['RAMdrid: una persona', '/provincias/28/cartel.png?v=1']); assert.doesNotMatch(JSON.stringify(c), /\bana\b/, 'X se guarda la tarjeta: no lleva a nadie')
  const { props } = await abre('28'); assert.deepEqual([props.gente.map(g => g.a), props.hay, props.total], [['ana'], { 28: 1 }, 1], 'quien se quita del mapa no sale'); assert.deepEqual(Object.keys(props.gente[0]).filter(k => !['a', 'p', 'k', 'ver', 'e', 'j', 't'].includes(k)), [], 'nada más que lo del mapa y la fecha')
})

test('el cartel que enseña X, con gente y sin nadie', async () => {
  const pide = p => dibuja(new Request(`https://ejemplo.test/provincias/${p}/cartel.png`), { params: Promise.resolve({ p }) }); for (const v of ['00', 'xx']) assert.equal((await pide(v)).headers.get('location'), 'https://ejemplo.test/og.png')
  await L.entra('ana', null, clave('ana')); await L.situa('ana', clave('ana'), '28')
  for (const p of ['28', '38', '51']) { const r = await pide(p), b = Buffer.from(await r.arrayBuffer()); assert.equal(r.headers.get('content-type'), 'image/png'); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630]) }
  assert.deepEqual([cartel('28', 0, null), cartel('28', 3, { rival: '45', suyos: 2 })], ['/provincias/28/cartel.png?v=0', '/provincias/28/cartel.png?v=3-45-2'], 'cambia cuando cambia lo que se ve')
  assert.deepEqual([enCartel(0, null), enCartel(1, null)], ['Quien llegue primero la estrena.', 'En el resto del país no vive nadie todavía.'])
})
