// El barómetro del CIX: qué encuestas se encuentran en X, cada cuánto se mira, qué se enseña de cada una y quién las retira
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import * as almacen from '../desarrollo/almacen.mjs'
import { cuenta, pega } from '../desarrollo/pega.mjs'
import { sql, todo, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), B = await import('../src/lib/servidor/barometro.js'), C = await import('../src/lib/servidor/copia.js'), E = await import('../src/lib/servidor/equipo.js'), { cuando, cuentaEncuesta, resultado } = await import('../src/lib/comun/barometro.js'), { pesa } = await import('../src/lib/comun/ideas.js')
const ruta = await import('../src/app/api/administracion/barometro/route.js'), registro = await import('../src/app/api/administracion/registro/route.js'), noche = await import('../src/app/api/copia/route.js'), pagina = await import('../src/app/barometro/[id]/page.jsx'), siempre = await import('../src/app/barometro/page.jsx'), { GET: dibuja } = await import('../src/app/barometro/[id]/resultado.png/route.js'), { GET: cix } = await import('../src/app/barometro/cix.png/route.js')
const { Barometro } = await import('../src/componentes/barometro/Barometro.jsx')
console.log = () => {}; console.error = () => {}

const WEB = 'https://ejemplo.test', DIA = 864e5, clave = a => createHash('md5').update(a).digest('hex'), en = dias => new Date(Date.now() + dias * DIA).toISOString(), que = id => ({ params: Promise.resolve({ id }) })
// La jefa es la número 1, que es quien lleva la web
beforeEach(async () => { almacen.vacia(); await vacia(); pega.encuestas = []; pega.preguntas = []; pega.sinEncuestas = false; process.env.X_ENCUESTAS_BEARER_TOKEN = 'de-pega'; await L.entra('jefa', null, clave('jefa'), cuenta('jefa')) })
const publica = (id, mas = {}) => { const e = { id: `${id}`, de: cuenta('jefa'), a: 'jefa', texto: 'El barómetro del CIX. ¿Tabuladores o espacios? Gracias https://t.co/abc', opciones: [['Espacios', 7331], ['Tabuladores', 1229]], desde: en(-1), hasta: en(2), ...mas }; pega.encuestas.push(e); return e }
const pasan = minutos => sql`update republica.estado set encuestas_mirada = encuestas_mirada - ${minutos}::int * interval '1 minute'`
const hay = async () => (await B.encuestas(() => {})).map(e => e.id), mira = async () => { await pasan(16); return B.actualiza() }, cierra = e => { e.hasta = en(-.01) }
const pide = async (a, metodo, datos, mas = {}) => { const r = await ruta[metodo](new Request(`${WEB}/api/administracion/barometro`, { method: metodo, headers: { host: 'ejemplo.test', cookie: `panel=${a}.${clave(a)}; sesion=${a}.${clave(a)}`, ...(metodo !== 'GET' && { origin: WEB }), ...mas }, ...(datos && { body: JSON.stringify(datos) }) })); return { c: r.status, ...await r.json().catch(() => ({})) } }

test('encuentra sola la encuesta, con su pregunta, sus respuestas y cuántos votos lleva', async () => {
  publica(10, { texto: 'El barómetro del CIX &gt; enero.\n\n¿Café &amp; código o solo café? https://t.co/abc' }); assert.equal(await B.actualiza(), true); const [e] = await B.encuestas(() => {})
  assert.deepEqual([e.id, e.pregunta, e.opciones, e.votos, e.cerrada], ['10', '¿Café & código o solo café?', [['Espacios'], ['Tabuladores']], 8560, false]); assert.match(pega.preguntas[0], /^\/2\/tweets\/search\/recent\?.*from:jefa/)
  for (const [i, [texto, pregunta]] of [['BAROMETRO  del\ncix: elige bando', 'elige bando'], ['El barómetro del CIX', 'El barómetro del CIX']].entries()) { publica(20 + i, { texto }); await mira(); assert.equal((await B.encuesta(`${20 + i}`)).pregunta, pregunta) }
})

test('solo valen las de la cuenta de quien lleva la web, y se sabe por su número, no por la arroba', async () => {
  publica(1, { de: cuenta('otra') }); publica(2, { a: 'ana', de: cuenta('ana') }); publica(3, { opciones: null }); publica(4, { texto: '¿Qué tal?' }); publica(5); await L.entra('ana', null, clave('ana'), cuenta('ana')); await B.actualiza(); assert.deepEqual(await hay(), ['5'])
  await sql`update republica.personas set cuenta = null where numero = 1`; pega.preguntas = []; assert.equal(await mira(), false, 'sin saber cuál es la cuenta no se pregunta nada'); assert.deepEqual(pega.preguntas, [])
})

test('mientras está abierta, lo que lleva cada respuesta no se guarda ni sale por ningún sitio', async () => {
  const e = publica(10), secretos = /7331|1229|85[.,]6|14[.,]4/; await B.actualiza(); assert.doesNotMatch(await todo(), secretos); const html = pinta(Barometro, { l: await B.encuestas(() => {}), ahora: Date.now() })
  assert.doesNotMatch(html, secretos); assert.doesNotMatch(html, /%/); assert.match(html, /Espacios/); assert.match(html, /8560 votos|8\.560 votos/); assert.match(html, /x\.com\/i\/status\/10"[^>]*>Votar en X/); assert.doesNotMatch(JSON.stringify(await pide('jefa', 'GET')), secretos, 'tampoco en la administración')
  const r = await dibuja(new Request(`${WEB}/barometro/10/resultado.png`), que('10')); assert.deepEqual([r.status, new URL(r.headers.get('location')).pathname], [302, '/barometro/cix.png']); assert.equal((await pagina.generateMetadata(que('10'))).title, siempre.metadata.title)
  // Ya ha pasado la hora, pero X todavía no da el resultado
  cierra(e); e.contando = true; await mira(); assert.doesNotMatch(await todo(), secretos); assert.match(pinta(Barometro, { l: await B.encuestas(() => {}), ahora: Date.now() }), /X está acabando de contar/)
})

test('al cerrarse sale el resultado tal cual, y ya no se vuelve a leer ni cambia', async () => {
  const e = publica(10); await B.actualiza(); cierra(e); await mira(); const [r] = await B.encuestas(() => {}); assert.deepEqual([r.cerrada, r.opciones, r.votos], [true, e.opciones, 8560])
  const html = pinta(Barometro, { l: [r], ahora: Date.now() }); assert.match(html, /85,6/); assert.match(html, /Contarlo en X/); assert.doesNotMatch(html, /Votar en X/)
  e.opciones = [['Espacios', 1], ['Tabuladores', 99]]; await mira(); assert.deepEqual((await B.encuesta('10')).opciones, r.opciones); e.desde = en(-9); pega.preguntas = []; await mira(); assert.equal(pega.preguntas.length, 1, 'solo la búsqueda')
})

test('entre todas las visitas se mira X una vez cada cuarto de hora, también si falla', async () => {
  publica(10); assert.deepEqual(await Promise.all([1, 2, 3, 4].map(() => B.actualiza())), [true, false, false, false]); assert.equal(pega.preguntas.length, 1); await pasan(14); assert.equal(await B.actualiza(), false); await pasan(2); assert.equal(await B.actualiza(), true); assert.equal(pega.preguntas.length, 2)
  pega.sinEncuestas = true; await pasan(16); await assert.rejects(B.actualiza(), /503/); assert.equal(await B.actualiza(), false); assert.equal(pega.preguntas.length, 3); assert.deepEqual(await hay(), ['10'], 'lo que había se queda')
})

test('quien entra no espera a X, menos si se acaba de cerrar una', async () => {
  const e = publica(10), luego = []; assert.deepEqual(await B.encuestas(f => luego.push(f)), []); assert.equal(pega.preguntas.length, 0); assert.equal(luego.length, 1); await luego[0](); assert.deepEqual(await hay(), ['10']); await B.encuestas(f => luego.push(f)); assert.equal(luego.length, 1, 'recién mirado, no')
  cierra(e); await sql`update republica.encuestas set hasta = ${e.hasta}::timestamptz`; await pasan(4); const [r] = await B.encuestas(() => assert.fail('no se deja para luego')); assert.equal(r.cerrada, true)
  e.contando = true; await sql`update republica.encuestas set cerrada = false, opciones = '[["Espacios"],["Tabuladores"]]'`; pega.sinEncuestas = true; await pasan(4); assert.equal((await B.encuestas(() => {}))[0].cerrada, false, 'y si X falla, sale lo que había')
})

test('el resultado no se pierde aunque nadie entre en la página durante días', async () => {
  const e = publica(10); await B.actualiza(); cierra(e); e.desde = en(-20); await mira(); assert.equal((await B.encuesta('10')).cerrada, true); assert.match(pega.preguntas.at(-1), /^\/2\/tweets\?ids=10&/)
})

test('la tarea de cada noche las repasa, y si X falla la copia se hace igual', async t => {
  process.env.CRON_SECRET = 'de-pega'; t.after(() => { delete process.env.CRON_SECRET }); publica(10); const llama = () => noche.GET(new Request(`${WEB}/api/copia`, { headers: { authorization: 'Bearer de-pega' } })); await B.actualiza(); publica(11); assert.equal((await llama()).status, 200); assert.deepEqual((await hay()).toSorted(), ['10', '11'])
  pega.sinEncuestas = true; assert.equal((await llama()).status, 200); assert.equal((await C.copias()).length, 1)
  await C.abre(false); pega.preguntas = []; assert.equal(await B.actualiza({ ya: true }), false, 'con los cambios parados no se lee nada'); assert.deepEqual(pega.preguntas, [])
})

test('sin clave no se llama a X, y la página dice que no hay ninguna', async () => {
  delete process.env.X_ENCUESTAS_BEARER_TOKEN; publica(10); assert.deepEqual(await B.encuestas(() => assert.fail('no hay nada que hacer luego')), []); assert.equal(await B.actualiza({ ya: true }), false); assert.deepEqual(pega.preguntas, []); assert.match(pinta(Barometro, { l: [], ahora: Date.now() }), /no hay ninguna encuesta/); assert.match((await pide('jefa', 'PUT', {})).dice, /falta la clave/)
  assert.doesNotMatch(readFileSync(new URL('../src/lib/servidor/barometro.js', import.meta.url), 'utf8'), /X_BEARER_TOKEN/, 'la de los cargos es otra'); assert.match(readFileSync(new URL('../.env.example', import.meta.url), 'utf8'), /^# X_ENCUESTAS_BEARER_TOKEN=$/m)
})

test('si el post se borra en X antes de cerrarse, deja de salir', async () => {
  publica(10); publica(11); await B.actualiza(); pega.encuestas.shift(); await mira(); assert.deepEqual(await hay(), ['11'])
})

test('la retira solo el superadmin, queda en el registro y no vuelve en la siguiente lectura', async () => {
  const e = publica(10); await B.actualiza(); for (const [a, rol] of [['ada', 'admin'], ['mara', 'moderador'], ['berto', null]]) { await L.entra(a, null, clave(a), cuenta(a)); if (rol) await E.ponRol('jefa', clave('jefa'), { n: (await L.busca(a, clave(a))).n, rol }) }
  for (const [a, c] of [['ada', 403], ['mara', 403], ['berto', 404]]) for (const [metodo, datos] of [['GET'], ['PUT', {}], ['DELETE', { id: '10' }]]) assert.equal((await pide(a, metodo, datos)).c, c, `${a} ${metodo}`)
  assert.equal((await B.retira('ada', clave('ada'), '10')).noPuede, true); assert.equal((await pide('jefa', 'DELETE', { id: '10' }, { origin: 'http://malo' })).c, 403); assert.deepEqual(await hay(), ['10'])
  assert.equal((await pide('jefa', 'DELETE', { id: '10' })).c, 200); assert.equal((await pide('jefa', 'DELETE', { id: '10' })).c, 404); assert.equal((await pide('jefa', 'DELETE', {})).c, 404); assert.deepEqual(await hay(), []); assert.equal(await B.encuesta('10'), null)
  await mira(); cierra(e); await mira(); assert.deepEqual(await hay(), []); assert.equal((await pide('jefa', 'PUT', {})).c, 200); assert.deepEqual(await hay(), []); const { encuestas: [x] } = await pide('jefa', 'GET'); assert.ok(x.retirada)
  const { hechos: [h] } = await (await registro.GET(new Request(`${WEB}/api/administracion/registro?tipo=retiradas`, { headers: { cookie: `panel=jefa.${clave('jefa')}; sesion=jefa.${clave('jefa')}` } }))).json(); assert.deepEqual([h.que, h.quien.a, h.detalle], ['retira-encuesta', 'jefa', { pregunta: '¿Tabuladores o espacios?', votos: 8560 }])
})

test('mirar X ahora no espera al turno, y dice si ha fallado', async () => {
  await B.actualiza(); publica(10); assert.equal((await pide('jefa', 'PUT', {})).c, 200); assert.deepEqual(await hay(), ['10']); let r = await pide('jefa', 'GET'); assert.ok(r.clave && r.cuenta && r.bien >= r.mirada); pega.sinEncuestas = true; assert.match((await pide('jefa', 'PUT', {})).dice, /X no ha contestado/); r = await pide('jefa', 'GET'); assert.ok(r.mirada > r.bien)
})

test('van en la copia, y al restaurarla no vuelve una que se ha retirado después', async () => {
  publica(10); publica(11, { hasta: en(-.01) }); await B.actualiza(); const antes = await C.vuelca(), { nombre } = await C.guarda(); await pide('jefa', 'DELETE', { id: '10' }); await C.abre(false); await C.restaura(nombre); assert.deepEqual(await hay(), ['11'])
  await sql`truncate republica.encuestas`; assert.ok(C.compara(antes, await C.vuelca()).includes('Faltan encuestas del barómetro.')); await C.restaura(nombre); assert.deepEqual(await C.vuelca().then(v => v.encuestas), antes.encuestas); const { encuestas, ...vieja } = antes; assert.deepEqual(C.revisa(vieja), []); assert.deepEqual(C.revisa(antes), [])
})

test('el enlace de un resultado lleva su imagen, y la página se abre por él', async () => {
  publica(10, { hasta: en(-.01) }); publica(11, { texto: 'Barómetro del CIX. ¿Uno, dos, tres o cuatro?', hasta: en(-.5), opciones: [['Uno', 1], ['Dos', 1], ['Tres con una respuesta larga', 1], ['Cuatro', 0]] }); publica(12, { texto: `Barómetro del CIX. ¿${'Palabra '.repeat(33)}?`, hasta: en(-.6), opciones: [['Sí', 0], ['No', 0]] }); await B.actualiza(); const m = await pagina.generateMetadata(que('11')); assert.equal(m.openGraph.images[0].url, '/barometro/11/resultado.png'); assert.match(m.openGraph.images[0].alt, /Uno: 33,3\s%/); assert.equal(m.robots.index, false)
  const mide = async r => { const b = Buffer.from(await r.arrayBuffer()); assert.deepEqual([r.status, b.readUInt32BE(16), b.readUInt32BE(20)], [200, 1200, 630]); assert.ok(b.length < 6e5) }; for (const id of ['10', '11', '12']) await mide(await dibuja(new Request(`${WEB}/barometro/${id}/resultado.png`), que(id))); await mide(await cix())
  const l = await B.encuestas(() => {}); assert.match(pinta(Barometro, { l, cual: '11', ahora: Date.now() }), /<h2>¿Uno, dos, tres o cuatro\?<\/h2>/); for (const id of ['99', 'x', '__proto__', '1'.repeat(30)]) { assert.equal((await pagina.generateMetadata(que(id))).title, siempre.metadata.title); assert.equal((await dibuja(new Request(`${WEB}/barometro/${id}/resultado.png`), que(id))).status, 302) }
  assert.match(pinta(Barometro, { l: [await B.encuesta('12')], ahora: Date.now() }), /No ha votado nadie/)
})

test('lo que se cuenta en X: las cuentas, los empates y que quepa', async () => {
  assert.deepEqual(resultado({ votos: 3, opciones: [['a', 1], ['b', 1], ['c', 1]] }).map(r => [r.parte, r.gana]), Array(3).fill(['33,3\u00a0%', true])); assert.deepEqual(resultado({ votos: 0, opciones: [['a', 0], ['b', 0]] }).map(r => [r.parte, r.gana]), Array(2).fill(['0\u00a0%', false]))
  for (const pregunta of ['¿Sí?', `¿${'larguísima '.repeat(26)}?`]) { const t = new URL(cuentaEncuesta({ id: '10', pregunta, votos: 312, opciones: Array.from({ length: 4 }, (_, i) => [`${i}`.repeat(25), 78]) })).searchParams.get('text'), [dice, enlace] = [t.replace(/https:\S+$/, ''), /https:\S+$/.exec(t)[0]]; assert.ok(pesa(dice) + 23 <= 280, pregunta); assert.match(enlace, /\/barometro\/10$/); assert.match(dice, /312 votos en X\./) }
})

test('cuándo se cierra, en la hora de Madrid', () => {
  const ahora = Date.parse('2027-01-12T18:00:00Z'); assert.deepEqual(['2027-01-12T22:30:00Z', '2027-01-13T00:05:00Z', '2027-01-15T18:00:00Z'].map(t => cuando(t, ahora)), ['hoy a las 23:30', 'mañana a la 1:05', 'el viernes 15 de enero a las 19:00'])
})
