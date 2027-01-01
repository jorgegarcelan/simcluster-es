// Las ideas y sus firmas, y que las etapas de la hoja de ruta digan lo mismo en todas partes
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { sql, todo, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'
import * as almacen from '../desarrollo/almacen.mjs'

const L = await import('../src/lib/servidor/lista.js'), I = await import('../src/lib/servidor/ideas.js'), C = await import('../src/lib/servidor/copia.js'), ruta = await import('../src/app/api/ideas/route.js')
const K = await import('../src/lib/comun/concursos.js'), { ETAPAS } = await import('../src/lib/comun/etapas.js'), { limpia, pega } = await import('../src/lib/comun/textoDeIdea.js'), WEB = 'https://ejemplo.test'
const X = await import('../src/lib/comun/ideas.js'), { Idea } = await import('../src/componentes/ideas/Idea.jsx'); console.error = () => {}
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex')
// Un navegador donde ha entrado esa persona. Cada uno, desde su conexión
const dentro = async (a, ip = a, cuenta = null) => {
  await L.entra(a, null, clave(a), cuenta)
  return async (metodo, datos, mas = {}) => {
    const r = await ruta[metodo](new Request(`${WEB}/api/ideas?mias`, { method: metodo, headers: { host: 'ejemplo.test', cookie: `sesion=${a}.${clave(a)}`, 'x-real-ip': ip, ...(metodo !== 'GET' && { origin: WEB }), ...mas }, ...(datos && { body: JSON.stringify(datos) }) })); return { c: r.status, cache: r.headers.get('cache-control'), ...await r.json() }
  }
}
const publicas = async () => { const r = await ruta.GET(new Request(`${WEB}/api/ideas`)); return { cache: r.headers.get('cache-control'), ...await r.json() } }
const TEXTO = 'Que los ministerios publiquen un changelog.'

test('proponer, firmar, quitar la firma y retirar', async () => {
  const ana = await dentro('Ana'), berto = await dentro('berto'); const { c, id } = await ana('POST', { texto: `  ${TEXTO}\n\n `, etapa: 'elecciones' }); assert.equal(c, 200)
  assert.deepEqual(await berto('PUT', { id, firma: true }), { c: 200, cache: 'no-store', firmada: true }); assert.equal((await berto('PUT', { id, firma: true })).c, 200, 'dos veces es lo mismo que una')
  const [i] = (await berto('GET')).ideas; assert.deepEqual([i.a, i.texto, i.etapa, i.firmas, i.ultimas, i.mia, i.firmada], ['Ana', TEXTO, 'elecciones', 1, ['berto'], false, true]); assert.equal((await ana('GET')).ideas[0].mia, true)
  assert.equal((await ana('PUT', { id, firma: true })).c, 400, 'nadie firma la suya'); await berto('PUT', { id, firma: false }); assert.equal((await publicas()).ideas[0].firmas, 0)
  assert.equal((await berto('DELETE', { id })).c, 404, 'la de otra persona no se retira'); assert.equal((await publicas()).ideas.length, 1); assert.equal((await ana('DELETE', { id })).retirada, true); assert.equal((await publicas()).ideas.length, 0); assert.equal((await berto('PUT', { id, firma: true })).c, 404)
})

test('quien lleva la web puede retirar cualquiera, y lo es por su número y no por su arroba', async () => {
  const jefe = await dentro('jefa', 'jefa', '1'), ana = await dentro('ana'), berto = await dentro('berto'), { id } = await ana('POST', { texto: TEXTO }), ve = async quien => (await quien('GET')).ideas[0].modera; assert.deepEqual([await ve(ana), await ve(berto), await ve(jefe)], [undefined, undefined, true]); assert.equal('modera' in (await publicas()).ideas[0], false)
  assert.equal((await jefe('DELETE', { id })).c, 200); assert.equal((await publicas()).ideas.length, 0)
  await L.quita('jefa', null); const otra = await dentro('jefa', 'jefa', '2'), { id: suya } = await ana('POST', { texto: TEXTO }); assert.equal(await ve(otra), undefined); assert.equal((await otra('DELETE', { id: suya })).c, 404, 'quien se queda con su arroba no hereda el poder')
})

test('solo quien ha entrado con X, y desde la web', async () => {
  const ana = await dentro('ana'); const { id } = await ana('POST', { texto: TEXTO }), antes = await todo()
  const otra = (metodo, datos, cookie) => ruta[metodo](new Request(`${WEB}/api/ideas`, { method: metodo, headers: { host: 'ejemplo.test', origin: WEB, ...(cookie && { cookie }) }, body: JSON.stringify(datos) })).then(r => r.status)
  const { clave: deAntes } = await L.apunta('carla') // apuntada a mano: no ha demostrado que la cuenta sea suya
  for (const cookie of [null, `sesion=ana.${clave('otra')}`, `sesion=carla.${deAntes}`]) { assert.equal(await otra('POST', { texto: `${TEXTO} Y otra.` }, cookie), 401); assert.equal(await otra('PUT', { id, firma: true }, cookie), 401); assert.equal(await otra('DELETE', { id }, cookie), 401) }
  assert.equal((await ana('POST', { texto: TEXTO }, { origin: 'http://malo' })).c, 403); await L.quita('carla', null); assert.deepEqual(JSON.parse(await todo()).filter(x => Array.isArray(x)).map(x => x.length), JSON.parse(antes).filter(x => Array.isArray(x)).map(x => x.length))
})

test('lo que se admite en una idea', async () => {
  for (const mal of ['', 'corta', '1234567890 1234567890', 'x'.repeat(281), 'Mirad esto: https://malo.test/a', 'Entrad todos en malo.com ahora', 'Que se encargue @alguien de esto', 'Que se encargue ＠alguien de esto']) assert.ok(pega(limpia(mal)), mal)
  for (const bien of [TEXTO, 'Que todo esté en Node.js y no en otra cosa', '¿Y si votamos? Yo digo que sí…', 'Menos quedadas.Es lo que hace falta.', 'ñ'.repeat(280)]) assert.equal(pega(limpia(bien)), undefined, bien)
  assert.equal(limpia('uno\u202e dos\u200b\n\ttres\u0000'), 'uno dos tres')
  assert.equal(limpia('Pes\u200ceta\u3164 \u200dy\ufe0f duro'), 'Peseta y duro', 'lo que no se ve no sirve para repetir un nombre'); assert.equal(limpia('Un 👩‍💻 y un ❤️'), 'Un 👩‍💻 y un ❤️', 'los emojis se quedan como están')
  const ana = await dentro('ana'); assert.deepEqual(await ana('POST', { texto: 'corta' }), { c: 400, cache: 'no-store', error: 'mal', dice: 'Cuéntala con alguna palabra más.' }); assert.equal((await ana('POST', { texto: { a: 1 } })).c, 400); assert.equal((await ana('POST', { texto: TEXTO, etapa: 99 })).c, 200); assert.equal((await publicas()).ideas[0].etapa, null, 'una etapa que no existe es ninguna'); assert.equal((await ana('POST', { texto: TEXTO })).dice, 'Esa ya la has propuesto.')
})

test('tres al día por persona, y topes por conexión', async () => {
  const ana = await dentro('ana'), r = []; for (let i = 0; i < 4; i++) r.push((await ana('POST', { texto: `${TEXTO} ${i}` })).c); assert.deepEqual(r, [200, 200, 200, 429])
  await sql`update republica.ideas set cuando = cuando - interval '25 hours'`; assert.equal((await ana('POST', { texto: `${TEXTO} 5` })).c, 200, 'al día siguiente, otra vez')
  const c = []; for (let i = 0; i < 11; i++) c.push((await (await dentro(`p${i}`, 'misma'))('POST', { texto: TEXTO })).c); assert.deepEqual(c, [...Array(10).fill(200), 429])
  const { id } = (await publicas()).ideas[0]; await sql`update republica.topes set veces = 300 where que = 'ideas'`; await ana('PUT', { id, firma: true }); await sql`update republica.topes set veces = 300 where que = 'firmas'`
  assert.equal((await ana('PUT', { id, firma: true })).c, 429); assert.equal((await ana('PUT', { id, firma: false })).c, 200, 'quitarla se puede siempre')
})

test('las más firmadas y las propias salen aunque haya más de quinientas nuevas', async () => {
  const ana = await dentro('ana'), berto = await dentro('berto'); await dentro('carla'); const { id } = await ana('POST', { texto: `${TEXTO} Firmada.` }), otra = (await ana('POST', { texto: `${TEXTO} Sin firmas.` })).id; await berto('PUT', { id, firma: true })
  await sql`update republica.ideas set cuando = cuando - interval '1 day'`; await sql.unsafe(`insert into republica.ideas (id, de, texto) select lpad(to_hex(n), 12, '0'), 'carla', 'Idea número ' || n from generate_series(1, 500) n`)
  const salen = l => [id, otra].map(x => l.ideas.some(i => i.id === x)); assert.deepEqual(salen(await publicas()), [true, false]); assert.deepEqual(salen(await ana('GET')), [true, true], 'quien la propuso la puede retirar')
})

test('lo que se enseña a todo el mundo', async () => {
  const ana = await dentro('ana', '8.8.8.8'), berto = await dentro('berto'); await L.nombra('ana', [['Notario/a de Cafés', 'Por los cafés']], clave('ana')); const { id } = await ana('POST', { texto: TEXTO, etapa: 'concursos' }); await berto('PUT', { id, firma: true })
  const r = await publicas(); assert.match(r.cache, /s-maxage=15/); assert.deepEqual(Object.keys(r), ['cache', 'ideas']); assert.deepEqual(Object.keys(r.ideas[0]).sort(), ['a', 'etapa', 'firmas', 'id', 'k', 't', 'texto', 'ultimas', 'ver']); assert.equal((await ana('GET')).cache, 'no-store', 'la de cada persona no se guarda en ningún sitio')
  await L.muestra('ana', clave('ana'), false); assert.deepEqual(Object.keys((await publicas()).ideas[0]).sort(), ['a', 'etapa', 'firmas', 'id', 't', 'texto', 'ultimas'], 'de quien no sale en el mapa, solo la arroba')
})

test('al irse alguien se van sus ideas y sus firmas', async () => {
  await dentro('jefa'); const ana = await dentro('ana'), berto = await dentro('berto'), { id } = await ana('POST', { texto: TEXTO }), otra = await berto('POST', { texto: TEXTO }); await berto('PUT', { id, firma: true }); await ana('PUT', { id: otra.id, firma: true })
  await L.quita('ana', clave('ana')); const { ideas } = await publicas(); assert.deepEqual(ideas.map(i => [i.a, i.firmas]), [['berto', 0]]); assert.ok(!(await todo()).includes('ana'))
})

test('las copias llevan las ideas, y las de antes de que las hubiera no se las llevan por delante', async () => {
  const ana = await dentro('Ana'), berto = await dentro('berto'); await dentro('carla'); const { id } = await ana('POST', { texto: TEXTO, etapa: 'poblacion' }); await berto('PUT', { id, firma: true }); const { nombre } = await C.guarda(), buena = await C.vuelca(); assert.equal(buena.ideas[0].f.length, 1)
  await ana('DELETE', { id }); await berto('POST', { texto: `${TEXTO} Otra.` }); assert.deepEqual(C.compara(buena, await C.vuelca(), { conserva: true }), ['Cambian las ideas o sus firmas.'])
  await C.abre(false); assert.equal((await ana('POST', { texto: TEXTO })).c, 503, 'con la lista cerrada no se propone'); await C.restaura(nombre); assert.deepEqual(C.compara(buena, await C.vuelca(), { conserva: true }), []); const [i] = (await publicas()).ideas; assert.deepEqual([i.id, i.a, i.etapa, i.firmas, i.t], [id, 'Ana', 'poblacion', 1, new Date(buena.ideas[0].t).toISOString()])
  const { ideas, ...vieja } = JSON.parse(almacen.lee(nombre)); vieja.gente = vieja.gente.filter(g => g.a !== 'berto'); await almacen.put('copias/vieja.json', JSON.stringify(vieja)); await C.restaura('copias/vieja.json'); assert.deepEqual((await publicas()).ideas.map(x => [x.id, x.firmas]), [[id, 0]], 'se queda la de Ana, sin la firma de quien ya no está')
  assert.match(C.revisa({ ...vieja, ideas }).join(), /berto/)
})

test('pedir un concurso es una idea más, y no se pide dos veces el mismo', async () => {
  const [ana, berto, carla] = await Promise.all(['ana', 'berto', 'carla'].map(a => dentro(a))), pide = (quien, t) => quien('POST', { texto: K.peticion(t), etapa: 'concursos' })
  const { c, id } = await pide(ana, 'El himno'); assert.equal(c, 200); assert.equal((await publicas()).ideas[0].texto, 'Un concurso para el himno')
  assert.deepEqual(await pide(berto, 'el HIMNO'), { c: 400, cache: 'no-store', error: 'mal', dice: 'Ese ya lo ha pedido otra persona. Puedes firmarlo.' }); assert.equal((await pide(ana, 'El himno')).dice, 'Esa ya la has propuesto.')
  assert.equal((await berto('POST', { texto: K.peticion('El himno'), etapa: 'elecciones' })).c, 200, 'solo se mira entre los concursos'); assert.equal((await pide(berto, 'La mascota')).c, 200); await carla('PUT', { id, firma: true })
  const { l, libres } = K.pedidos((await publicas()).ideas); assert.deepEqual(l.map(i => [K.loPedido(i.texto), i.firmas]), [['El himno', 1], ['La mascota', 0]]); assert.deepEqual(libres, K.DESPUES)
  await ana('DELETE', { id }); assert.equal((await pide(carla, 'El himno')).c, 200, 'si quien lo pidió lo retira, lo puede pedir otra persona')
})

test('cómo se escribe lo que se pide, y qué queda por pedir', () => {
  for (const [t, queda] of [['El himno', 'Un concurso para el himno'], ['  un concurso para   La mascota ', 'Un concurso para la mascota'], ['IA de guardia', 'Un concurso para IA de guardia'], ['Elche', 'Un concurso para Elche']]) assert.equal(K.peticion(t), queda)
  assert.equal(K.loPedido('Un concurso para el himno'), 'El himno')
  for (const mal of ['', 'el', '123', 'x'.repeat(81), 'el himno de @alguien', 'ver malo.com']) assert.ok(pega(K.loQueFalta(mal), K.PIDE), mal)
  assert.ok([...K.peticion('ñ'.repeat(K.PIDE.max))].length <= 280, 'cabe en la base'); for (const d of K.DESPUES) assert.equal(pega(K.peticion(d)), undefined, d)
  const de = (id, texto, firmas, t, etapa = 'concursos') => ({ id, texto, firmas, t, etapa }), r = K.pedidos([de('a', K.peticion(K.DESPUES[0]), 1, '2'), de('b', 'Otra cosa que no es', 9, '1', null), de('c', 'Un concurso para el himno', 1, '1'), de('d', 'Un concurso para la mascota', 3, '3'), de('e', 'Que en los billetes salga un pato.', 8, '1')])
  assert.deepEqual([r.l.map(i => i.id), r.libres], [['d', 'c', 'a'], K.DESPUES.slice(1)])
  assert.deepEqual([K.peticion('El himno'), 'Que en los billetes salga un pato.'].map(texto => K.esPeticion(de('f', texto, 0, '1'))), [true, false]); assert.equal(K.esPeticion(de('g', K.peticion('El himno'), 0, '1', 'elecciones')), false)
})

test('una enmienda dice a qué artículo va, y no a todos se les puede poner', async () => {
  await dentro('jefa'); const ana = await dentro('ana'), berto = await dentro('berto'), carla = await dentro('carla')
  assert.equal((await ana('POST', { texto: TEXTO, etapa: 'elecciones', articulo: 'capital' })).c, 200); assert.equal((await berto('POST', { texto: TEXTO, articulo: 'nuevo' })).c, 200); await carla('POST', { texto: TEXTO, etapa: 'elecciones' })
  const de = async () => Object.fromEntries((await publicas()).ideas.map(i => [i.a, [i.etapa, i.articulo]])); assert.deepEqual(await de(), { ana: ['constituyente', 'capital'], berto: ['constituyente', 'nuevo'], carla: ['elecciones', undefined] }, 'todas son del proceso constituyente')
  for (const articulo of ['bandera', 'moneda', 'intocable', 'inventado', '', 4, { a: 1 }, ['capital']]) assert.deepEqual([articulo, (await carla('POST', { texto: `${TEXTO} Otra.`, articulo })).dice], [articulo, 'Ese artículo no se puede enmendar.'])
  const { nombre } = await C.guarda(); await L.quita('ana', clave('ana')); await C.abre(false); await C.restaura(nombre); assert.deepEqual((await de()).ana, ['constituyente', 'capital'], 'vuelve con la copia')
})

test('los artículos: cada uno con su id, su texto y su sitio', async () => {
  const { ARTICULOS, NUEVO, TITULOS, aQueVa, seEnmienda } = await import('../src/lib/comun/constitucion.js'), ids = ARTICULOS.map(x => x.id)
  assert.equal(new Set([...ids, NUEVO]).size, ids.length + 1); for (const id of [...ids, NUEVO]) assert.match(id, /^[a-z]{1,20}$/, 'lo exige la base de datos'); assert.deepEqual(ARTICULOS.map(x => x.n), ids.map((_, i) => i + 1)); assert.equal(new Set(TITULOS.map(t => t.id)).size, TITULOS.length)
  const textos = await readFile(new URL('../src/componentes/constitucion/articulos.jsx', import.meta.url), 'utf8'); for (const id of ids) assert.match(textos, new RegExp(`^  ${id}: \\{`, 'm'), `${id} no tiene texto`)
  assert.deepEqual(ids.filter(id => !seEnmienda(id)), ['bandera', 'escudo', 'diseno', 'moneda', 'intocable']); assert.deepEqual(['capital', NUEVO, 'yanoesta'].map(aQueVa), ['Enmienda al artículo 6, de la capital', 'Enmienda para añadir un artículo', 'Enmienda a la Constitución'])
})

test('las etapas dicen lo mismo en la web y en el README', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8'), filas = [...readme.matchAll(/^\| \*\*(\d+)\. (.+?)\*\*( \(ahora\))? \|/gm)]
  assert.deepEqual(filas.map(f => [+f[1], f[2], !!f[3]]), ETAPAS.map(e => [e.n, e.titulo, !!e.ahora])); assert.deepEqual(ETAPAS.map(e => e.n), ETAPAS.map((_, i) => i + 1))
  assert.ok(readme.includes(`Etapa: ${ETAPAS.find(e => e.ahora).titulo.toLowerCase()}`), 'la insignia'); for (const e of ETAPAS) assert.equal(I.etapa(e.id), e.id)
})

// Lo que llega a X al pulsar, y lo que ocupa allí, donde el enlace cuenta siempre como 23
const post = i => new URL(X.cuentaIdea({ id: 'a1b2c3d4e5f6', firmas: 0, texto: TEXTO, ...i })).searchParams.get('text'), ocupa = t => X.pesa(t.replace(/https:\S+$/, 'x'.repeat(23)))

test('el post de una idea dice qué se ha hecho, y su enlace lleva a esa', () => {
  const casos = { 'De momento solo me convence a mí': { mia: true }, 'lo ve normal una persona': { mia: true, firmas: 1 }, 'lo ven normal 9 personas': { mia: true, firmas: 9 }, 'pero la primera firma sí': { firmada: true, firmas: 1 }, 'pero una de las 9 firmas sí': { firmada: true, firmas: 9 }, 'Quiero cambiar la Constitución del Simcluster, artículo 6, de la capital.': { mia: true, articulo: 'capital' }, 'le falta un artículo. Lo he escrito yo': { mia: true, articulo: 'nuevo' }, 'He firmado para cambiar la Constitución del Simcluster, artículo 6, de la capital.': { firmada: true, firmas: 2, articulo: 'capital' }, 'tenga un artículo más': { firmada: true, firmas: 2, articulo: 'nuevo' }, 'Quiero cambiar la Constitución del Simcluster. No': { mia: true, articulo: 'yanoesta' } }
  for (const [dice, i] of Object.entries(casos)) { const t = post({ a: 'ana', ...i }); assert.ok(t.includes(dice), t); assert.ok(t.endsWith(`:\n\n«${TEXTO}»\n\nhttps://republicadelsimcluster.tech/ideas/a1b2c3d4e5f6`), t); assert.doesNotMatch(t, /@|\bana\b|undefined/, 'no menciona a nadie') }
  assert.equal(new Set(Object.values(casos).map(post)).size, 10); assert.ok(post({ mia: true, texto: 'Que diga «viernes» y ya está.' }).includes('«Que diga “viernes” y ya está.»'))
})

test('por larga que sea la idea, el post cabe en X y se corta donde toca', async () => {
  const { ARTICULOS, NUEVO } = await import('../src/lib/comun/constitucion.js'), largas = ['palabra, '.repeat(31), 'ñ'.repeat(280), '👩‍💻'.repeat(93), '国'.repeat(280), 'Una… y otra… '.repeat(21)].map(limpia)
  for (const texto of largas) { for (const articulo of [undefined, NUEVO, ...ARTICULOS.map(x => x.id)]) for (const i of [{ mia: true }, { mia: true, firmas: 12345 }, { firmada: true, firmas: 12345 }]) { const t = post({ ...i, articulo, texto }); assert.ok(ocupa(t) <= 280, `${ocupa(t)}: ${t}`); assert.ok(ocupa(t) > 255, `sobra sitio: ${t}`) } }
  assert.equal(X.corta('Que haya más cafés, y mejores.', 22), 'Que haya más cafés…', 'sin la coma'); assert.equal(X.corta('Que haya más cafés', 18), 'Que haya más cafés'); assert.equal(X.corta('Que haya más cafés', 17), 'Que haya más…'); assert.equal(X.corta('👩‍💻'.repeat(5), 14), '👩‍💻👩‍💻…', 'los emojis, enteros')
  // La web no deja poner malo.com, pero sí malo.comunidad: al cortarla no puede quedar lo primero
  for (const t of ['Mirad lo de malo.comunidad ahora mismo', `${'x'.repeat(20)}.comunidad`]) { assert.equal(pega(t), undefined); for (let n = 5; n < X.pesa(t); n++) assert.doesNotMatch(X.corta(t, n), /\.com…/, `${n}`) }
})

test('quien la propuso pide firmas, quien la ha firmado lo cuenta, y a los demás solo se les pide que firmen', () => {
  const de = i => pinta(Idea, { i: { id: 'a1b2c3d4e5f6', a: 'ana', ver: '/u/ana-1', etapa: null, texto: TEXTO, t: '2026-12-28T10:00:00Z', firmas: 2, ultimas: ['berto', 'carla'], ...i }, yo: 'berto' }), enlaces = h => [...h.matchAll(/<a class="([^"]+)" href="https:\/\/x\.com\/intent\/post[^"]+" target="_blank" rel="noopener">([^<]+)</g)].map(m => m.slice(1))
  assert.deepEqual(enlaces(de({ mia: true })), [['boton hueco', 'Pedir firmas en X']]); assert.deepEqual(enlaces(de({ firmada: true })), [['enlace', 'Contarlo en X']]); assert.match(de({ firmada: true }), />Quitar mi firma</)
  for (const i of [{}, { modera: true }, { mia: false, firmada: false }]) { assert.doesNotMatch(de(i), /intent/); assert.match(de(i), /<button class="boton hueco"[^>]*>Firmar</) }
})

test('el enlace de una idea enseña en X lo que pide, y si se retira, lo de siempre', async () => {
  const { generateMetadata } = await import('../src/app/ideas/[idea]/page.jsx'), { metadata } = await import('../src/app/ideas/page.jsx'), { GET } = await import('../src/app/ideas/[idea]/pliego.png/route.js'), T = await import('../src/lib/servidor/tarjeta.js')
  const params = idea => ({ params: Promise.resolve({ idea }) }), de = id => generateMetadata(params(id)), saca = async id => { const r = await GET(null, params(id)), b = Buffer.from(await r.arrayBuffer()); assert.equal(r.headers.get('content-type'), 'image/png'); return b }
  const ana = await dentro('ana'), berto = await dentro('berto'), { id } = await ana('POST', { texto: TEXTO, articulo: 'capital' }), { id: otra } = await berto('POST', { texto: `${TEXTO} Cada mes.` }), m = await de(id)
  assert.deepEqual([m.openGraph.url, m.openGraph.images[0].url, m.robots], [`/ideas/${id}`, `/ideas/${id}/pliego.png`, { index: false }]); assert.ok(m.openGraph.title.includes(TEXTO)); assert.match(m.openGraph.description, /Enmienda al artículo 6, de la capital/); assert.match((await de(otra)).openGraph.description, /Una idea para el país/)
  const suya = await saca(id), siempre = await saca('000000000000'); assert.ok(siempre.equals(await T.pliego())); assert.ok(!suya.equals(siempre)); assert.ok(!suya.equals(await saca(otra)))
  await berto('PUT', { id, firma: true }); assert.deepEqual(await de(id), m, 'las firmas no salen'); assert.doesNotMatch(JSON.stringify(m), /\bana\b|berto/)
  await ana('DELETE', { id }); assert.equal(await de(id), metadata); assert.ok(siempre.equals(await saca(id)), 'retirada'); for (const no of ['nada', "' or 1=1", '']) assert.equal(await de(no), metadata, no)
  for (const texto of ['Que haya más cafés.', limpia('palabra, '.repeat(31)), 'ñ'.repeat(280), 'i '.repeat(140).trim()]) for (const articulo of [undefined, 'nuevo', 'contexto']) { const b = Buffer.from(await T.pliegoDe({ texto, articulo })); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630]); assert.ok(b.length < 6e5, `pesa ${b.length}`) }
})
