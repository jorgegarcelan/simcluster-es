// Las imágenes que enseña X al compartir el panel, el mapa, la Constitución, los concursos y los fundadores
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as almacen from '../desarrollo/almacen.mjs'
import { sql, vacia } from './base.mjs'
import './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), T = await import('../src/lib/servidor/tarjeta.js'), { siLlega } = await import('../src/lib/servidor/cabeza.js'), { ARTICULOS } = await import('../src/lib/comun/constitucion.js'), { CONCURSOS } = await import('../src/lib/comun/concursos.js'); CONCURSOS.splice(1); delete CONCURSOS[0].desde; delete CONCURSOS[0].aplazado // solo el de la moneda, y sin aplazar, para que no dependa de cuáles haya abiertos ese día
const PAGINAS = { panel: 'poblacion', mapa: 'censo', concursos: 'papeleta', constitucion: 'tapa', fundadores: 'album' }, l = {}
for (const [p, i] of Object.entries(PAGINAS)) l[p] = { pagina: await import(`../src/app/${p}/page.jsx`), ...await import(`../src/app/${p}/${i}.png/route.js`) }
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex'), llega = async (a, p) => { await L.entra(a, null, clave(a)); await L.situa(a, clave(a), p) }
const cabeza = async p => l[p].pagina.metadata ?? await l[p].pagina.generateMetadata(), url = async p => (await cabeza(p)).openGraph.images[0].url
const mide = async (r, que) => { const b = Buffer.from(r instanceof Response ? await r.arrayBuffer() : await r); assert.equal(b.subarray(1, 4).toString(), 'PNG', que); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630], que); return b }
const sinBase = async f => { const { DATABASE_URL } = process.env; delete process.env.DATABASE_URL; try { return await f() } finally { process.env.DATABASE_URL = DATABASE_URL } }

test('cada página lleva la suya, que mide lo que pide X y no lleva a nadie', async () => {
  await llega('ana', '28')
  for (const [p, i] of Object.entries(PAGINAS)) {
    const c = await cabeza(p), [{ url, alt, width, height }] = c.openGraph.images; assert.match(url, new RegExp(`^/${p}/${i}\\.png(\\?v=[\\w-]+)?$`)); assert.ok(alt, p); assert.deepEqual([width, height, c.twitter.card], [1200, 630, 'summary_large_image'])
    assert.doesNotMatch(JSON.stringify(c), /\bana\b/, p); const r = await l[p].GET(); assert.equal(r.headers.get('content-type'), 'image/png'); await mide(r, p)
  }
})

test('la dirección cambia cuando cambia lo que se ve', async () => {
  await llega('ana', '28'); assert.equal(await url('panel'), '/panel/poblacion.png?v=1'); const antes = await url('mapa'); assert.match((await cabeza('panel')).openGraph.images[0].alt, /hay una persona\. Faltan 99 para ser 100\./)
  await llega('berto', '28'); assert.equal(await url('panel'), '/panel/poblacion.png?v=2'); const con = await url('mapa'); assert.notEqual(con, antes, 'vive más gente en la misma')
  await L.situa('berto', clave('berto'), '45'); assert.equal(await url('panel'), '/panel/poblacion.png?v=2'); assert.notEqual(await url('mapa'), con, 'se ha mudado')
  assert.equal(await url('constitucion'), `/constitucion/tapa.png?v=${ARTICULOS.length}`)
})

test('la de los concursos lleva la fecha que se ha puesto en /administracion, y sin ninguno abierto no dice cuál', async () => {
  const pon = hasta => sql`insert into republica.concursos (id, hasta) values ('moneda', ${hasta}::timestamptz) on conflict (id) do update set hasta = excluded.hasta`, falta = new Date(Date.now() + 9 * 864e5).toISOString()
  await pon(falta); assert.equal(await url('concursos'), `/concursos/papeleta.png?v=moneda-${falta.slice(0, 10)}`); const abierta = await mide(await l.concursos.GET())
  await pon('2026-12-28T12:00:00Z'); assert.equal(await url('concursos'), '/concursos/papeleta.png?v=ninguno'); assert.doesNotMatch((await cabeza('concursos')).openGraph.images[0].alt, /moneda/); assert.ok(!abierta.equals(await mide(await l.concursos.GET())))
})

test('con varios abiertos sale el que se cierra antes, y el enlace a uno lleva su propia papeleta', async t => {
  const [moneda] = CONCURSOS, { hasta } = moneda, pronto = { ...moneda, id: 'pronto', titulo: 'El himno del país', hasta: new Date(Date.now() + 864e5).toISOString() }; moneda.hasta = new Date(Date.now() + 9 * 864e5).toISOString(); CONCURSOS.push(pronto); t.after(() => { CONCURSOS.pop(); moneda.hasta = hasta })
  assert.match(await url('concursos'), /\?v=pronto-/); const { generateMetadata } = await import('../src/app/concursos/[concurso]/page.jsx'), de = async concurso => (await generateMetadata({ params: Promise.resolve({ concurso }) })).openGraph.images[0], saca = async u => mide(await l.concursos.GET(new Request(`https://ejemplo.test${u}`)))
  const a = await de('moneda'), b = await de('pronto'); assert.match(a.url, /^\/concursos\/papeleta\.png\?de=moneda&v=[\d-]+$/); assert.match(b.alt, /vota .+ hasta el/); const [suya, otra, lista] = [await saca(a.url), await saca(b.url), await mide(await l.concursos.GET())]; assert.ok(!suya.equals(otra)); assert.ok(otra.equals(lista))
  assert.ok(lista.equals(await saca('/concursos/papeleta.png?de=inventado'))); pronto.hasta = '2026-01-01T00:00:00Z'; assert.equal((await de('pronto')).url, '/og.png', 'cerrado ya no pide el voto'); assert.ok(suya.equals(await saca('/concursos/papeleta.png?de=pronto')))
})

test('mientras uno espera, su papeleta dice desde cuándo se vota, y la de la lista no lo pide', async t => {
  const [c] = CONCURSOS, { hasta } = c; t.after(() => { c.hasta = hasta; delete c.desde; delete c.aplazado }); const pagina = await import('../src/app/concursos/[concurso]/page.jsx'), de = () => pagina.generateMetadata({ params: Promise.resolve({ concurso: c.id }) }), saca = async url => mide(await l.concursos.GET(new Request(`https://ejemplo.test${url}`)))
  const dia = n => new Date(Date.now() + n * 864e5).toISOString(); c.hasta = dia(20); const antes = await saca((await de()).openGraph.images[0].url); c.desde = dia(9); c.aplazado = true
  const m = await de(), [i] = m.openGraph.images; assert.equal(i.url, `/concursos/papeleta.png?de=moneda&v=${c.desde.slice(0, 10)}`); assert.match(i.alt, / desde el /); assert.match(m.description, /Aplazado\. Se vuelve a votar el /); assert.match(m.openGraph.title, /: se vota desde el /); assert.ok(!antes.equals(await saca(i.url)))
  assert.equal(await url('concursos'), '/concursos/papeleta.png?v=ninguno')
})

test('si la base falla o tarda, sale una imagen sin cifras y se guarda poco', async t => {
  t.mock.method(console, 'error', () => {}); assert.equal(await siLlega(async () => { throw new Error('caída') }), undefined); assert.equal(await siLlega(() => new Promise(() => {}), 5), undefined)
  await llega('ana', '28'); const con = {}; for (const p of ['panel', 'mapa', 'concursos']) con[p] = await mide(await l[p].GET())
  await sinBase(async () => { for (const p of ['panel', 'mapa', 'concursos']) { assert.equal(await url(p), `/${p}/${PAGINAS[p]}.png`); const r = await l[p].GET(); assert.match(r.headers.get('cache-control'), /s-maxage=15$/); assert.ok(!con[p].equals(await mide(r)), p) } })
  assert.ok(con.panel.equals(await mide(await l.panel.GET())), 'al volver la base, vuelven las cifras')
})

test('pedirla muchas veces no la dibuja muchas veces', async () => {
  let n = 0; const dibuja = async () => { n++; return T.poblacion(7) }; for (const v of [7, 7, 7, 8, 8]) await mide(await T.responde('prueba', v, dibuja)); assert.equal(n, 2)
})

test('se dibujan con cualquier cifra', async () => {
  for (const n of [undefined, 0, 1, 99, 100, 249, 1234, 123456]) await mide(T.poblacion(n), `con ${n}`); for (const hay of [undefined, {}, { 28: 1 }, Object.fromEntries(Array.from({ length: 52 }, (_, i) => [`${i + 1}`.padStart(2, '0'), i + 1]))]) await mide(T.censo(hay))
  await mide(T.papeleta()); await mide(T.papeleta({ ...CONCURSOS[0], id: 'otro', titulo: 'El lema del país' }))
})
