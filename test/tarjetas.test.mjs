// Las imágenes que enseña X al compartir las páginas. Las de cada persona, provincia, embajada, citación y postal están con lo suyo
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import * as almacen from '../desarrollo/almacen.mjs'
import { sql, vacia } from './base.mjs'
import './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), T = await import('../src/lib/servidor/tarjeta.js'), { siLlega } = await import('../src/lib/servidor/cabeza.js'), { ARTICULOS } = await import('../src/lib/comun/constitucion.js'), { CONCURSOS } = await import('../src/lib/comun/concursos.js'); CONCURSOS.splice(1); delete CONCURSOS[0].desde; delete CONCURSOS[0].aplazado // solo el de la moneda, y sin aplazar, para que no dependa de cuáles haya abiertos ese día
const PAGINAS = { panel: 'poblacion', mapa: 'censo', concursos: 'papeleta', constitucion: 'tapa', fundadores: 'album', ideas: 'pliego', citaciones: 'sobre', postales: 'muestra', barometro: 'cix' }, l = {}
for (const [p, i] of Object.entries(PAGINAS)) l[p] = { pagina: await import(`../src/app/${p}/page.jsx`), ...await import(`../src/app/${p}/${i}.png/route.js`) }
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex'), llega = async (a, p) => { await L.entra(a, null, clave(a)); await L.situa(a, clave(a), p) }
const cabeza = async p => l[p].pagina.metadata ?? await l[p].pagina.generateMetadata(), url = async p => (await cabeza(p)).openGraph.images[0].url
const mide = async (r, que) => { const b = Buffer.from(r instanceof Response ? await r.arrayBuffer() : await r); assert.equal(b.subarray(1, 4).toString(), 'PNG', que); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630], que); assert.ok(b.length < 6e5, `${que}: pesa ${b.length}, y WhatsApp no enseña las que pasan de 600 KB`); return b }
const sinBase = async f => { const { DATABASE_URL } = process.env; delete process.env.DATABASE_URL; try { return await f() } finally { process.env.DATABASE_URL = DATABASE_URL } }

test('cada página lleva la suya, que mide lo que pide X y no lleva a nadie', async () => {
  await llega('ana', '28')
  for (const [p, i] of Object.entries(PAGINAS)) {
    const c = await cabeza(p), [{ url, alt, width, height }] = c.openGraph.images; assert.match(url, new RegExp(`^/${p}/${i}\\.png(\\?v=[\\w-]+)?$`)); assert.ok(alt, p); assert.deepEqual([width, height, c.twitter.card], [1200, 630, 'summary_large_image'])
    assert.doesNotMatch(JSON.stringify(c), /\bana\b/, p); const r = await l[p].GET(); assert.equal(r.headers.get('content-type'), 'image/png'); await mide(r, p)
  }
})

test('la general y la de cada número del Boletín', async t => {
  await mide(await (await import('../src/app/og.png/route.js')).GET(), 'la general'); assert.deepEqual((await import('../src/lib/servidor/cabeza.js')).cabeza({ ruta: '/x', titulo: 'x', dice: 'x' }).openGraph.images[0].url, '/og.png')
  const { GET } = await import('../src/app/boletin/[n]/portada.png/route.js'), pide = n => GET(new Request(`https://ejemplo.test/boletin/${n}/portada.png`), { params: Promise.resolve({ n }) }), uno = await mide(await pide('1')); assert.ok(uno.equals(await mide(await pide('1'))))
  await llega('ana', '28'); assert.ok(uno.equals(await mide(await pide('1'))), 'no depende de quién haya'); for (const n of ['0', '01', 'x', '999999']) { const r = await pide(n); assert.deepEqual([r.status, new URL(r.headers.get('location')).pathname], [302, '/og.png'], n) }
  t.mock.method(console, 'error', () => {}); const { lienzo, guarda } = await import('../src/lib/servidor/materiales.js'); await mide(await guarda((await lienzo('no_existe')).cv), 'si no se puede leer el fondo')
})

// Si falta una, el dibujo sale con otra cualquiera y nadie avisa
test('están todas las letras que piden los dibujos', async () => {
  const D = await import('../src/lib/comun/dnia.js')
  for (const l of ['VERSAL', 'TITULAR', 'LISA', 'TEXTO', 'FIRMA', 'MONO']) { const [, nombre] = /^"(.+?)"/.exec(D[l]); assert.ok(GlobalFonts.has(nombre), `falta ${nombre}`) }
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

test('quien pide el voto enseña su diseño, y si lo retira sale la papeleta de siempre', async t => {
  const [c] = CONCURSOS, { hasta } = c, dia = new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), otraVez = s => { c.hasta = `${dia}T12:00:0${s}Z` } // con otra hora se vuelve a dibujar, y se ve lo mismo
  otraVez(0); t.after(() => { c.hasta = hasta }); const { presenta, retira, vota } = await import('../src/lib/servidor/concursos.js'), { generateMetadata } = await import('../src/app/concursos/[concurso]/[candidatura]/page.jsx'), { rutaDe } = await import('../src/lib/comun/concursos.js')
  const pinta = async color => { const cv = createCanvas(300, 140), x = cv.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 300, 140); return (await cv.encode('jpeg')).toString('base64') }, mete = async (a, texto, imagenes) => { await llega(a, '28'); return (await presenta(a, clave(a), { concurso: c.id, texto, imagenes })).id }
  const de = (id, concurso = c.id, busca = {}) => generateMetadata({ params: Promise.resolve({ concurso, candidatura: id }), searchParams: Promise.resolve(busca) }), saca = async u => mide(await l.concursos.GET(new Request(`https://ejemplo.test${u}`))), url = m => m.openGraph.images[0].url
  const ana = await mete('ana', 'El duro', [await pinta('#c00'), await pinta('#00c')]), berto = await mete('berto', 'El token', [await pinta('#0c0')]), carla = await mete('carla', 'La perra'), general = await saca(`/concursos/papeleta.png?de=${c.id}`), m = await de(ana)
  assert.equal(url(m), `/concursos/papeleta.png?de=${c.id}&candidatura=${ana}&v=${c.hasta.slice(0, 10)}`); assert.match(m.openGraph.title, /«El duro»/); assert.deepEqual([m.openGraph.url, m.robots], [rutaDe(c, { id: ana }), { index: false }])
  const suya = await saca(url(m)), todas = [general, suya, await saca(url(await de(berto))), await saca(url(await de(carla)))]; assert.equal(new Set(todas.map(b => b.toString('base64'))).size, 4, 'cada una, la suya')
  const otra = await de(ana, c.id, { ajena: '' }), neutra = await saca(url(otra)); assert.equal(url(otra), url(m).replace('&v=', '&ajena&v=')); assert.equal(otra.openGraph.url, `${rutaDe(c, { id: ana })}?ajena`); assert.match(otra.openGraph.title, /^«El duro», en el concurso «/); assert.doesNotMatch(otra.openGraph.title, /vota/i, 'la enseña otra persona, y no puede parecer su voto')
  assert.ok(!suya.equals(neutra), 'sin marcar'); assert.ok(suya.equals(await saca(url(m))), 'y la de quien pide el voto sigue como estaba')
  await vota('berto', clave('berto'), ana, true); const con = await de(ana); assert.deepEqual(con, m, 'los votos no salen'); assert.doesNotMatch(JSON.stringify(con), /\bana\b|berto|\bvotos?\b/); otraVez(1); assert.ok(suya.equals(await saca(url(m))), 'ni en la imagen')
  t.mock.method(console, 'error', () => {}); almacen.vacia(); otraVez(2); assert.ok(general.equals(await saca(url(m))), 'si no se puede abrir su diseño')
  await retira('ana', clave('ana'), ana); const sin = await de(ana); assert.equal(url(sin), `/concursos/papeleta.png?de=${c.id}&v=${c.hasta.slice(0, 10)}`); assert.equal(sin.robots, undefined); assert.ok(general.equals(await saca(url(m))), 'retirada')
  for (const no of ['nada', '000000000000', "' or 1=1"]) assert.equal(url(await de(no)), url(sin), no); assert.deepEqual(await de(berto, 'inventado'), {})
  c.hasta = '2026-01-01T00:00:00Z'; assert.equal(url(await de(berto)), '/og.png', 'cerrado ya no se pide')
})

test('el nombre de una candidatura cabe en su papeleta, tenga o no imagen', async () => {
  for (const c of CONCURSOS.concat({ ...CONCURSOS[0], id: 'otro', titulo: 'El diseño del DNIA' })) for (const texto of ['El ñu', 'x'.repeat(c.largo.max), 'palabras '.repeat(20).slice(0, c.largo.max).trim()]) for (const ajena of [false, true]) await mide(T.papeletaDe(c, { texto }, undefined, ajena), texto)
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

test('el retrato y la cabecera para X miden lo que pide X, y dejan libre donde X pone la foto', async () => {
  const { retrato, cabecera } = await import('../src/lib/comun/perfilDeX.js'), foto = createCanvas(300, 200); foto.getContext('2d').fillRect(0, 0, 150, 200)
  const hace = (f, d) => { const cv = createCanvas(1, 1); f(cv, d); return cv }, claros = (cv, X, Y, w, h) => { const { data } = cv.getContext('2d').getImageData(X, Y, w, h); let n = 0; for (let i = 0; i < data.length; i += 4) if (data[i] > 150 && data[i + 1] > 120) n++; return n }
  const caras = [{ arroba: 'demo_ana' }, { arroba: 'demo_ana', foto }, { arroba: 'demo_ana', foto, grabada: false }].map(d => hace(retrato, d)); for (const cv of caras) { assert.deepEqual([cv.width, cv.height], [800, 800]); assert.equal(claros(cv, 0, 0, 110, 110), 0, 'nada fuera del círculo') }
  assert.equal(new Set(caras.map(cv => createHash('md5').update(cv.toBuffer('image/png')).digest('hex'))).size, 3, 'sin foto, grabada y tal cual son distintas')
  const largo = 'Subsecretario/a de Reuniones que Podrían Haber Sido un Correo Electrónico Bastante Corto'
  for (const d of [{ cargo: largo, provincia: '38' }, { cargo: 'Notario/a', provincia: '00', pais: 'PT' }, { cargo: null, provincia: '08' }, {}]) {
    const cv = hace(cabecera, d); assert.deepEqual([cv.width, cv.height], [1500, 500]); assert.equal(claros(cv, 0, 0, 470, 500), 0, 'ahí va la foto'); assert.ok(claros(cv, 480, 40, 600, 420) > 2000, 'algo dice'); if (d.cargo === largo) assert.equal(claros(cv, 1082, 0, 14, 500), 0, 'no se mete en el mapa')
  }
})
