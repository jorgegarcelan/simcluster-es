// Entrar, la provincia, el cargo, el DNIA y el mapa, contra una base de datos y un almacén en memoria y con X y OpenAI de pega: sin claves y sin red
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { acepta, cuenta, pega, SITIOS } from '../desarrollo/pega.mjs'
import * as almacen from '../desarrollo/almacen.mjs'
import { sql, todo, vacia } from './base.mjs'

const LISTA = '../src/lib/servidor/lista.js', L = await import(LISTA), lista = await import('../src/app/api/lista/route.js'), mapa = await import('../src/app/api/mapa/route.js')
const x = await import('../src/app/api/x/route.js'), vuelve = await import('../src/app/api/x/vuelve/route.js')
const foto = await import('../src/app/u/[u]/foto/route.js'), tarjeta = await import('../src/app/u/[u]/dnia.png/route.js'), { cabezaDe } = await import('../src/lib/servidor/cabeza.js')
const { asunto } = await import('../src/lib/servidor/cargo.js'), preparado = (a, cargo) => sql`insert into republica.cargos (de, preparado, orden, cargo, porque, asunto) values (${a}, true, 1, ${cargo}, 'Por algo', ${asunto(cargo)})`
const { limpia } = await import('../src/lib/comun/textoDeIdea.js'), { numeroDnia } = await import('../src/lib/comun/dnia.js'), WEB = 'https://ejemplo.test', { WEB: PUBLICA } = await import('../src/lib/comun/web.js')
console.log = () => {}; console.error = () => {} // las funciones apuntan lo que gastan y lo que falla

// X: los tuits que se van escribiendo. El modelo da un cargo por cada cosa que haya detrás de «dice»
let tuits, id, visita = 0
const tuit = (a, t) => { tuits.set(String(++id), [a, t]); return `https://x.com/${a}/status/${id}?s=20` }
beforeEach(async () => {
  almacen.vacia(); await vacia(); tuits = new Map(); id = 800_000; Object.assign(pega, { sinRed: false, entradas: 0, perfiles: {}, fichas: {}, veces: { busca: 0, cargo: 0, x: 0 } })
  pega.tuit = n => tuits.get(n)
  pega.suyos = a => [...tuits].filter(([, t]) => t[0].toLowerCase() === a.toLowerCase()).map(([n, t]) => `https://x.com/${t[0]}/status/${n}`)
  pega.cargos = ({ tuits: [{ texto }] }) => texto.includes('FALLA') ? null : texto.split(' dice ')[1].split(', ').map((q, i) => ({ puesto: ['Director/a General', 'Inspector/a General', 'Notario/a'][i], destino: `de ${q}`, porque: `Por decir ${q}`, tuit: 1 }))
})

// Un navegador: guarda sus cookies, y si no se dice otra cosa, cada uno llega desde una conexión distinta
function navegador(ip = `10.0.0.${++visita}`) {
  const galletas = new Map([['otra', '1']])
  const cabeceras = () => ({ host: 'ejemplo.test', 'x-real-ip': ip, cookie: [...galletas].map(g => g.join('=')).join('; ') })
  const guarda = r => { pide.puestas = r.headers.getSetCookie(); for (const g of pide.puestas) { const [, n, v] = /^(\w+)=([^;]*)/.exec(g); if (/Max-Age=0/.test(g)) galletas.delete(n); else galletas.set(n, v) } return r }
  const pide = async (metodo, datos, mas = {}) => {
    const r = guarda(await lista[metodo](new Request(`${WEB}/api/lista`, { method: metodo, headers: { ...cabeceras(), ...(metodo !== 'GET' && { origin: WEB }), ...mas }, ...(datos !== undefined && { body: typeof datos === 'string' ? datos : JSON.stringify(datos) }) })))
    return { c: r.status, ...await r.json() }
  }
  const vaAX = async () => guarda(await x.GET(new Request(`${WEB}/api/x`, { headers: cabeceras() }))).headers.get('location')
  const vuelveDeX = async url => { const r = guarda(await vuelve.GET(new Request(url, { headers: cabeceras() }))); assert.equal(r.status, 303); return r.headers.get('location') }
  return Object.assign(pide, { vaAX, vuelveDeX, entra: async a => vuelveDeX(acepta(await vaAX(), a)), galleta: () => galletas.get('sesion') ?? '', pon: v => galletas.set('sesion', v) })
}
const enMapa = async () => (await L.enMapa()).map(g => g.a).join()
// Alguien que entra con X y pone su provincia
const dentro = async (arroba, provincia = '28') => { const n = navegador(); assert.equal(await n.entra(arroba), '/#x=bien'); if (provincia) await n('PUT', { arroba, provincia }); return [n, await n('GET')] }
// Alguien que se apuntó antes de que se entrara con X, y que no ha demostrado que la cuenta sea suya
const deAntes = async arroba => { const n = navegador(), { clave } = await L.apunta(arroba); n.pon(`${arroba}.${clave}`); return [n, await n('GET')] }

test('las arrobas, el número y la letra', () => {
  for (const v of ['@Ana_1', 'https://x.com/Ana_1?s=20', 'x.com/Ana_1/status/1', ' Ana_1 ']) assert.equal(L.arroba(v), 'Ana_1')
  for (const v of ['', '@', 'a b', 'ana@b', 'dieciseis_letras', 'ñu', '<b>', null]) assert.equal(L.arroba(v), null)
  assert.deepEqual([1, 17, 23, 12345678].map(numeroDnia), ['000000001R', '000000017V', '000000023T', '012345678Z'])
})

test('entrar, volver a entrar y quitarse', async () => {
  await dentro('jefa'); const [A, a] = await dentro('Ana_1'); assert.deepEqual([a.c, a.n, a.a, a.j, a.clave], [200, 2, 'Ana_1', true, undefined])
  const M = navegador(); assert.equal(await M.entra('ana_1'), '/#x=bien'); const m = await M('GET'); assert.deepEqual([m.n, m.a, m.p], [2, 'Ana_1', '28'], 'en el móvil es la misma persona'); assert.equal((await A('GET')).c, 200, 'y en el ordenador sigue dentro')
  const O = navegador(); assert.deepEqual([(await O('PUT', { arroba: 'ana_1', provincia: '08' })).c, (await O('DELETE', { arroba: 'ana_1' })).quitada], [404, false], 'nadie más la toca'); assert.equal(lista.POST, undefined, 'con la arroba sola no se apunta a nadie')
  assert.equal((await A('PUT', { arroba: 'ana_1' }, { origin: 'http://malo' })).c, 403); assert.equal((await A('PUT', { arroba: 'a b' })).c, 400); assert.equal((await A('PUT', 'zzz')).c, 400)
  assert.equal((await M('DELETE', { arroba: 'ana_1' })).quitada, true); assert.equal((await A('GET')).c, 404); assert.equal((await dentro('berto'))[1].n, 3, 'los números no se repiten')
})

// Quien deja su arroba en X y quien se la queda. La cuenta es el id que da X, y no cambia
test('quien se queda con la arroba de otra persona no entra en lo suyo', async () => {
  const [A, a] = await dentro('ana'), antes = await L.todas(); pega.fichas.ana = { id: '999' }; const O = navegador(); assert.equal(await O.entra('ana'), '/#x=ajena'); assert.equal(O.galleta(), '', 'sin sesión'); assert.deepEqual([(await O('GET')).a, (await A('GET')).n], [undefined, a.n])
  assert.deepEqual(await L.todas(), antes, 'no cambia nada')
})

test('quien cambia de arroba en X sigue siendo quien era, y la de antes queda libre', async () => {
  const [A] = await dentro('ana', '08'); await L.pon('ana', ['Notaria de Cafés', 'Por los cafés']); await preparado('ana', 'Fiscal de Cafés'); pega.fichas.ana2 = { id: cuenta('ana'), profile_image_url: 'https://pbs.twimg.com/profile_images/2/cara_normal.jpg' }
  const M = navegador(); assert.equal(await M.entra('ana2'), '/#x=bien'); const m = await M('GET'); assert.deepEqual([m.a, m.n, m.p, m.k[0]], ['ana2', 1, '08', 'Notaria de Cafés']); assert.equal((await L.todas()).length, 1); assert.equal((await A('GET')).c, 404, 'en los demás navegadores hay que volver a entrar')
  assert.deepEqual([almacen.lee('foto-ana'), almacen.lee('foto-ana2')], [undefined, '/profile_images/2/cara_400x400.jpg'])
  pega.fichas.ana = { id: '999' }; const [, o] = await dentro('ana', null); assert.deepEqual([o.n, o.p, o.k], [2, undefined, undefined], 'quien coge la arroba libre empieza de cero')
})

test('si dos personas se cambian la arroba, ninguna entra en lo de la otra', async () => {
  await dentro('ana'); await dentro('berto'); const [ana, berto] = ['ana', 'berto'].map(cuenta); Object.assign(pega.fichas, { ana: { id: berto }, berto: { id: ana } }); assert.deepEqual([await navegador().entra('ana'), await navegador().entra('berto')], ['/#x=ajena', '/#x=ajena'])
})

test('a quien entró antes de que se guardara su cuenta se le guarda al volver a entrar, y desde entonces no vale otra', async () => {
  const sin = () => sql`update republica.personas set cuenta = null`, tiene = async () => (await L.todas())[0].i; const [A] = await dentro('ana'); await sin()
  const M = navegador(); assert.equal(await M.entra('ana'), '/#x=bien'); assert.equal(await tiene(), cuenta('ana')); assert.equal((await A('GET')).c, 200, 'sigue dentro donde ya estaba')
  const [, a, clave] = /^(\w+)\.(\w+)$/.exec(M.galleta()); await sin(); await L.entra(a, null, clave, cuenta('ana')); assert.deepEqual([await tiene(), (await M('GET')).c], [cuenta('ana'), 200], 'y sin perder la sesión si ya estaba dentro'); pega.fichas.ana = { id: '999' }; assert.equal(await navegador().entra('ana'), '/#x=ajena')
})

test('la orden que le pregunta a X las cuentas que faltan', async t => {
  const dice = async () => { const l = [], { argv } = process; process.argv = ['node', 'lista.mjs', 'cuentas']; console.log = x => l.push(x); try { await import(`../scripts/lista.mjs?${Math.random()}`) } finally { process.argv = argv; console.log = () => {} } return l.join('\n') }
  await dentro('Ana'); await dentro('berto'); await dentro('carla'); await deAntes('dani'); await sql`update republica.personas set cuenta = null where id <> 'carla'`; pega.fichas.berto = null
  assert.equal(await dice(), '1 cuentas puestas. X no encuentra @berto: puede que ya no usen esa arroba.'); assert.deepEqual((await L.todas()).map(g => g.i), [cuenta('Ana'), undefined, cuenta('carla'), undefined], 'y de quien no ha entrado con X no se guarda')
})

test('quien se quita se va con todo, y si no se puede borrar todo, no se borra nada', async () => {
  await preparado('ana', 'Cónsul en Cafés'); await preparado('berto', 'Notario/a de Sillas'); pega.fichas.ana = { profile_image_url: 'https://pbs.twimg.com/profile_images/1/cara_normal.jpg' }
  await dentro('jefa'); const [A] = await dentro('ana'); assert.ok(almacen.lee('foto-ana'), 'tiene foto'); const antes = await todo()
  almacen.rompe(true); assert.deepEqual(await A('DELETE', { arroba: 'ana' }), { c: 500, error: 'guardar' }); assert.equal(await todo(), antes, 'si falla la foto, sigue como estaba'); assert.equal((await A('GET')).c, 200, 'y puede volver a probar')
  almacen.rompe(false); assert.equal((await A('DELETE', { arroba: 'ana' })).quitada, true)
  assert.equal(almacen.lee('foto-ana'), undefined); assert.doesNotMatch(await todo(), /"ana"/i, 'no queda ni su arroba'); assert.match(await todo(), /"berto"/, 'lo de otra persona no se toca')
})

test('la ida a X pide lo mínimo y la vuelta solo vale en el navegador que salió', async () => {
  const A = navegador(), u = new URL(await A.vaAX()), q = Object.fromEntries(u.searchParams); assert.equal(u.origin + u.pathname, 'https://x.com/i/oauth2/authorize')
  assert.deepEqual([q.scope, q.response_type, q.code_challenge_method, q.redirect_uri], ['tweet.read users.read', 'code', 'S256', `${PUBLICA}/api/x/vuelve`]); assert.match(A.puestas[0], /^x=[0-9a-f]{32}\.[\w-]{43}; Path=\/api\/x; Max-Age=600; HttpOnly; SameSite=Lax; Secure$/)
  const vuelta = acepta(u, 'ana'); assert.equal(await navegador().vuelveDeX(vuelta), '/#x=perdido', 'el enlace de vuelta de otra persona no abre su sesión'); const B = navegador(); await B.vaAX(); assert.equal(await B.vuelveDeX(vuelta), '/#x=perdido')
  assert.equal(pega.entradas, 0); assert.equal(await A.vuelveDeX(vuelta), '/#x=bien'); assert.equal(await A.vuelveDeX(vuelta), '/#x=perdido', 'no vale dos veces')
  await A.vaAX(); assert.equal(await A.vuelveDeX(`${WEB}/api/x/vuelve?error=access_denied`), '/#x=cancelado'); assert.equal((await A('GET')).a, 'ana', 'si cancela, sigue como estaba')
})

test('si X falla o faltan sus claves, se dice y no se apunta a nadie', async t => {
  pega.sinRed = true; assert.equal(await navegador().entra('ana'), '/#x=fallo'); pega.sinRed = false; const A = navegador(), vuelta = new URL(acepta(await A.vaAX(), 'ana')); vuelta.searchParams.set('code', 'inventado'); assert.equal(await A.vuelveDeX(vuelta), '/#x=fallo')
  const { X_CLIENT_SECRET } = process.env; t.after(() => { process.env.X_CLIENT_SECRET = X_CLIENT_SECRET }); delete process.env.X_CLIENT_SECRET; assert.equal(await navegador().vaAX(), '/#x=cerrado'); assert.equal((await L.todas()).length, 0)
})

test('con los cambios parados no se sale hacia X, y a quien vuelve se le dice por qué no entra', async () => {
  const A = navegador(), vuelta = acepta(await A.vaAX(), 'ana'); await sql`update republica.estado set abierta = false`; assert.equal(await navegador().vaAX(), '/#x=parada'); assert.equal(await A.vuelveDeX(vuelta), '/#x=parada'); assert.deepEqual([(await L.todas()).length, pega.entradas], [0, 0], 'ni se le pregunta a X, que cobra')
})

test('al entrar, X da la foto y la bio: la foto se guarda y la bio solo sirve para el cargo', async () => {
  const cara = n => `https://pbs.twimg.com/profile_images/${n}/cara_normal.jpg`, ve = async a => { const r = await pide(foto, a.ver.replace('?', '/foto?')); return r.status === 200 ? r.text() : r.status }
  pega.fichas = { ana: { description: 'Rompo cosas; en viernes 🚀', profile_image_url: cara(1) } }; tuit('ana', 'hoy dice Bicis'); let lee; const cargos = pega.cargos; pega.cargos = e => { lee = e; return cargos(e) }
  const [A, a] = await dentro('ana', null); assert.equal(await ve(a), '/profile_images/1/cara_400x400.jpg', 'la grande'); assert.ok(!(await todo()).includes('Rompo')); assert.equal(pega.entradas, 1, 'todo en la misma consulta')
  await A('PUT', { arroba: 'ana', busca: true }); assert.equal(lee.biografia, 'Rompo cosas; en viernes 🚀'); assert.ok(!(await todo()).includes('Rompo'))
  const cierra = a => A('DELETE', { arroba: a, sal: true }); pega.fichas.ana.profile_image_url = cara(2); await cierra('ana'); await A.entra('ana'); assert.match(A.puestas.find(g => g.startsWith('bio=')), /^bio=ana\.[\w-]+; Path=\/api; Max-Age=3600; HttpOnly; SameSite=Lax; Secure$/); assert.match(await ve(a), /images\/2\//, 'al volver a entrar se pone al día')
  tuit('berto', 'hoy dice Sillas'); await cierra('ana'); await A.entra('berto'); await A('PUT', { arroba: 'berto', busca: true }); assert.equal(lee.biografia, '', 'en el mismo navegador, la bio de otra persona no vale')
  pega.fichas.ana.profile_image_url = 'https://abs.twimg.com/sticky/default_profile_images/default_profile_normal.png'; await cierra('berto'); await A.entra('ana'); assert.equal(await ve(a), 404, 'si la quita en X, se quita aquí')
  pega.fichas.ana.profile_image_url = 'nada'; await cierra('ana'); assert.equal(await A.entra('ana'), '/#x=bien', 'sin foto también se entra')
})

test('muchas altas a la vez desde dos servidores: ninguna se pierde ni repite número', async () => {
  const otro = await import(`${LISTA}?otro`); await Promise.all(Array.from({ length: 40 }, async (_, i) => { await new Promise(r => setTimeout(r, Math.random() * 60)); await (i % 2 ? L : otro).entra(`p${i}`, `9.9.9.${i}`, 'a') }))
  const g = await L.todas(); assert.equal(g.length, 40); assert.equal(new Set(g.map(x => x.n)).size, 40)
})

test('20 altas y 30 entradas al día por conexión, y la IP no se guarda', async () => {
  const c = []; for (let i = 0; i < 31; i++) c.push(await navegador('203.0.113.7').entra(i < 21 ? `tope${i}` : 'tope0'))
  assert.deepEqual(c, [...Array(20).fill('/#x=bien'), '/#x=tope', ...Array(9).fill('/#x=bien'), '/#x=tope']); assert.equal(pega.entradas, 30, 'pasado el tope no se gasta'); assert.ok(!(await todo()).includes('203.0.113.7'))
})

test('volver de X con un código inventado no gasta el tope de todo el mundo', async () => {
  const n = navegador('203.0.113.8'), url = new URL(acepta(await n.vaAX(), 'ana')); url.searchParams.set('code', 'inventado')
  assert.equal(await n.vuelveDeX(url.href), '/#x=fallo'); assert.deepEqual((await sql`select que from republica.topes`).map(t => t.que), ['vueltas'], 'solo cuenta para esa conexión'); assert.equal(pega.entradas, 0)
})

test('un texto enorme no deja a la web pensando', async () => {
  const t = performance.now(); assert.equal(L.arroba('/'.repeat(100_000) + '\nx'), null); limpia('a' + '\u0301\u0316'.repeat(50_000)); assert.ok(performance.now() - t < 500)
})

test('la foto de quien se quita mientras llega no se queda guardada', async t => {
  await dentro('jefa')
  const [A, { ver }] = await dentro('ana'), antes = SITIOS['unavatar.io']; t.after(() => { SITIOS['unavatar.io'] = antes }); almacen.vacia(); let quitada
  SITIOS['unavatar.io'] = async () => { quitada = (await A('DELETE', { arroba: 'ana' })).quitada; return new Response('cara', { headers: { 'content-type': 'image/png' } }) }
  assert.equal((await pide(foto, ver.replace('?', '/foto?'))).status, 404); assert.deepEqual([quitada, almacen.lee('foto-ana')], [true, undefined])
})

test('la provincia: se pide a quien le falta y solo la cambia su dueña', async () => {
  assert.ok(['01', '28', '52', '00'].every(L.provincia)); for (const v of ['', '53', 28, 'Madrid', null, {}, ['28'], 'toString', '__proto__']) assert.equal(L.provincia(v), null)
  const [N, n] = await dentro('per', null); assert.deepEqual([n.sitio, n.p], [true, undefined])
  await L.situa('per', null, '29', 'px'); let r = await N('GET'); assert.deepEqual([r.p, r.sitio], ['29', true], 'la de su perfil de X sale, pero se le sigue pidiendo'); assert.notEqual(r.ver, n.ver, 'cambia la tarjeta de X')
  for (const v of ['99', '<b>', null]) assert.equal((await N('PUT', { arroba: 'per', provincia: v })).error, 'provincia'); r = await N('PUT', { arroba: 'per', provincia: '42' }); assert.deepEqual([r.p, r.sitio], ['42', false])
  assert.equal((await navegador()('PUT', { arroba: 'per', provincia: '01' })).c, 404)
})

test('el mapa: sale todo el mundo menos quien se quita, y no enseña nada privado', async () => {
  const [A] = await dentro('Ana'); await dentro('berto', null); assert.equal(await enMapa(), 'Ana,berto')
  assert.equal((await navegador()('PUT', { arroba: 'ana', mapa: false })).c, 404); await A('PUT', { arroba: 'ana', mapa: false }); assert.equal(await enMapa(), 'berto'); await A('PUT', { arroba: 'ana', mapa: true }); assert.equal(await enMapa(), 'Ana,berto')
  const { gente } = await (await mapa.GET()).json(); assert.deepEqual(new Set(gente.flatMap(Object.keys)), new Set(['a', 'p', 'ver', 'j'])); const [, clave] = A.galleta().split('.'); assert.ok(clave && !(await todo()).includes(clave), 'las claves se guardan resumidas')
})

test('si alguien apuntó a otra persona, la pierde cuando esa persona entra', async () => {
  const [I, i] = await deAntes('vic'); assert.deepEqual([i.n, i.j], [1, false]); await I('PUT', { arroba: 'vic', provincia: '08' })
  const V = navegador(); await V.entra('Vic'); const v = await V('GET'); assert.deepEqual([v.n, v.p, v.j], [1, '08', true]); assert.notEqual(v.ver, i.ver)
  assert.deepEqual([(await I('PUT', { arroba: 'vic', provincia: '01' })).c, (await I('DELETE', { arroba: 'vic' })).quitada, (await I('GET')).c, I.galleta()], [404, false, 404, '']); assert.equal((await V('GET')).p, '08')
})

test('quien ya estaba conserva su sesión, su número y su cargo', async () => {
  await preparado('leo', 'Cónsul en Cafés'); const [O, o] = await deAntes('leo'); assert.deepEqual([o.c, o.j, o.k[0]], [200, false, 'Cónsul en Cafés']); await O.entra('leo'); assert.deepEqual([(await O('GET')).j, (await L.todas()).length], [true, 1])
  // quien selló con un tuit, y quien se apuntó antes de que hubiera cookie y manda su clave
  await sql`update republica.personas set sello = '1234567890'`; const M = navegador(); await M.entra('leo'); assert.deepEqual([(await O('GET')).c, (await M('GET')).c], [200, 200])
  const { clave } = await L.apunta('eva'), E = navegador(); assert.equal((await E('PUT', { arroba: 'eva', clave })).c, 200); assert.equal(E.galleta(), `eva.${clave}`)
})

test('la sesión: una cookie que la página no puede leer', async () => {
  const N = navegador(); await N.entra('Berta'); assert.ok(N.puestas.some(g => /^panel=; Path=\/administracion; Max-Age=0;/.test(g)), 'la de /administracion, si era de otra cuenta, no se queda'); await L.quita('Berta', null); await vacia()
  const [A, a] = await dentro('Ana'); assert.match(A.puestas[0], /^sesion=Ana\.[0-9a-f]{32}; Path=\/api; Max-Age=34560000; HttpOnly; SameSite=Lax; Secure$/, 'se renueva en cada visita'); assert.deepEqual([a.a, a.n, a.p], ['Ana', 1, '28']); assert.deepEqual(await navegador()('GET'), { c: 200 })
  const X = navegador(); X.pon(`Ana.${'a'.repeat(32)}`); assert.equal((await X('GET')).c, 404, 'una clave inventada no vale'); X.pon('<b>.x'); assert.deepEqual(await X('GET'), { c: 200 }); assert.equal((await X('PUT', { arroba: 'ana', clave: null, provincia: '01' })).c, 404)
  assert.equal((await A('DELETE', { arroba: 'ana', sal: true })).quitada, false); assert.equal(A.galleta(), ''); assert.equal((await L.todas()).length, 1, 'cerrar la sesión no quita de la lista')
  const [B] = await dentro('berto'); await L.quita('berto', null); assert.equal((await B('GET')).c, 404); assert.equal(B.galleta(), '')
  const muchos = []; for (let i = 0; i < 6; i++) { const n = navegador(); await n.entra('cai'); muchos.push(n) } assert.deepEqual(await Promise.all(muchos.map(async n => (await n('GET')).c)), [404, 200, 200, 200, 200, 200], 'cinco navegadores: el sexto cierra el más antiguo')
})

test('con la sesión abierta no se vuelve a X, y cerrarla en un navegador no echa a los demás', async () => {
  const [A] = await dentro('ana'), [M] = await dentro('ana', null), van = pega.entradas; assert.equal(await A.vaAX(), '/'); assert.match(A.puestas[0], /^sesion=ana\.[0-9a-f]{32}; Path=\/api; Max-Age=34560000;/, 'y se renueva'); assert.equal(pega.entradas, van, 'no cuesta nada')
  const vieja = A.galleta(); for (let i = 0; i < 6; i++) { await A('DELETE', { arroba: 'ana', sal: true }); assert.equal(await A.entra('ana'), '/#x=bien') } assert.equal((await M('GET')).c, 200, 'el móvil sigue dentro')
  const R = navegador(); R.pon(vieja); assert.equal((await R('GET')).c, 404, 'la clave cerrada ya no vale'); const [O] = await deAntes('otra'); assert.match(await O.vaAX(), /^https:\/\/x\.com\//, 'quien no ha entrado con X sí va')
})

test('el cargo sale de un tuit suyo y nadie lleva el de otra persona', async () => {
  await preparado('otra', 'Cónsul en Cafés Raros') // uno ya preparado para alguien que aún no ha entrado
  const [A] = await dentro('ana'), [B] = await dentro('berto'), [C] = await dentro('carla'), pon = (n, a, t, de = a) => n('PUT', { arroba: a, enlace: tuit(de, t) })
  assert.match((await pon(A, 'ana', 'hoy dice Cosas', 'berto')).dice, /@berto, no de @ana/); assert.equal((await pon(A, 'ana', '🚀')).c, 400); assert.equal((await pon(A, 'ana', 'Ya tengo mi DNIA de la República del Simcluster')).c, 400); assert.equal(pega.veces.cargo, 0, 'nada de esto cuesta dinero')
  assert.deepEqual([(await pon(A, 'ana', 'FALLA dice x')).error], ['cargo'], 'si el modelo falla, no se inventa un cargo'); assert.equal((await pon(A, 'ana', 'hoy dice Teclados Rotos')).k[0], 'Director/a General de Teclados Rotos')
  assert.equal((await pon(B, 'berto', 'hoy dice los Teclados Rotos, Cafés Raros, Sillas')).k[0], 'Notario/a de Sillas', 'los dos primeros son de otra gente, aunque el puesto sea distinto'); assert.equal((await pon(C, 'carla', 'hoy dice Sillas, Teclados Rotos')).c, 502)
  const v = pega.veces.cargo; assert.equal((await pon(navegador(), 'ana', 'hoy dice Otra Cosa')).c, 404); assert.equal(pega.veces.cargo, v, 'otra persona ni lo cambia ni gasta')
  const l = []; for (const q of ['Uno', 'Dos', 'Tres', 'Cuatro']) l.push(await pon(A, 'ana', `hoy dice ${q}`)); assert.deepEqual(l.map(r => r.quedan), [2, 1, 0, 0]); assert.match(l[3].k[0], /de Tres$/, 'se puede cambiar tres veces')
})

test('buscar sus tuits: una vez por persona y solo con los que son suyos', async () => {
  const [B, b] = await dentro('bea'); assert.equal(b.busca, true); tuit('ajena', 'hoy dice Lo Ajeno'); tuit('bea', 'Ya tengo mi DNIA de la República del Simcluster'); tuit('bea', 'hoy dice Bicis, Patines, Patinetes')
  const suyos = pega.suyos; pega.suyos = a => [...suyos('ajena'), ...suyos(a), `https://x.com/${a}/status/999999999`]; let entra; const cargos = pega.cargos; pega.cargos = e => { entra = e; return cargos(e) }
  assert.equal((await navegador()('PUT', { arroba: 'bea', busca: true })).c, 404); assert.equal(pega.veces.busca, 0, 'otra persona no puede gastar su búsqueda')
  const r = await Promise.all([1, 2].map(() => B('PUT', { arroba: 'bea', busca: true }))); assert.equal(pega.veces.busca, 1, 'dos pestañas a la vez, una búsqueda'); assert.match(r.find(x => x.k).k[0], /de Bicis$/); assert.equal(entra.tuits.length, 1)
  const o = []; for (let i = 0; i < 3; i++) o.push((await B('PUT', { arroba: 'bea', otro: true })).k[0].split(' de ').pop()); assert.deepEqual(o, ['Patines', 'Patinetes', 'Bicis'], '«Otro cargo» da la vuelta')
  const [S] = await dentro('sola'), s = await S('PUT', { arroba: 'sola', busca: true }); assert.deepEqual([s.c, s.k, s.busca], [200, undefined, false], 'si no hay tuits, se pide un enlace')
})

test('los topes de gasto al día por conexión', async () => {
  const deUna = await Promise.all(Array.from({ length: 11 }, async (_, i) => { const n = navegador('8.8.8.8'); await n.entra(`vac${i}`); return n })); await Promise.all(deUna.map((n, i) => n('PUT', { arroba: `vac${i}`, busca: true }))); assert.equal(pega.veces.busca, 10)
  const [C] = await dentro('carla'), c = await Promise.all(Array.from({ length: 21 }, () => C('PUT', { arroba: 'carla', enlace: tuit('carla', 'FALLA dice x') }).then(r => r.c))); assert.equal(c.filter(x => x === 429).length, 1)
})

test('con la clave de X se lee en X, menos si la cuenta es privada', async t => {
  process.env.X_BEARER_TOKEN = 'de-pega'; t.after(() => { delete process.env.X_BEARER_TOKEN }); pega.perfiles = { equis: { tuits: ['hoy dice Equis'] }, candado: { protected: true } }
  const [E] = await dentro('equis'), [C] = await dentro('candado'); assert.match((await E('PUT', { arroba: 'equis', busca: true })).k[0], /de Equis$/); assert.equal((await C('PUT', { arroba: 'candado', busca: true })).k, undefined); assert.deepEqual(pega.veces, { busca: 0, cargo: 1, x: 3 })
})

const pide = (f, ruta) => f.GET(new Request(WEB + ruta), { params: Promise.resolve({ u: ruta.split(/[/?]/)[2] }) }) // como lo llama Next.js
test('la página y la foto de cada persona solo se ven con su enlace', async () => {
  const [, a] = await dentro('ana'), g = await L.compartida(a.ver.split(/[/?]/)[2]), { openGraph: { images: [{ url }] }, robots } = cabezaDe(g)
  assert.deepEqual(new Set(Object.keys(g)), new Set(['a', 'n', 't', 'k', 'p', 'j', 'ver']), 'a la página no le llega nada privado'); assert.equal(g.a, 'ana'); assert.match(url, /^\/u\/ana-[0-9a-f]{8}\/dnia\.png\?v=[0-9a-f]{4}$/); assert.equal(robots.index, false)
  for (const u of ['ana', 'ana-00000000', '', '__proto__', undefined]) assert.equal(await L.compartida(u), null); assert.equal((await pide(foto, '/u/ana-00000000/foto')).status, 404); assert.equal((await pide(tarjeta, '/u/ana-00000000/dnia.png')).headers.get('location'), `${WEB}/og.png`)
})

test('la tarjeta para X', async () => {
  const [, a] = await dentro('ana'), r = await pide(tarjeta, a.ver.replace('?', '/dnia.png?')), b = Buffer.from(await r.arrayBuffer()); assert.equal(r.headers.get('content-type'), 'image/png'); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630])
})

test('en local, X vuelve a la dirección que está abierta, que no puede ser localhost', async t => {
  t.after(() => { delete process.env.X_LOCAL }); process.env.X_LOCAL = '1'; assert.equal(new URL(await navegador().vaAX()).searchParams.get('redirect_uri'), 'http://ejemplo.test/api/x/vuelve')
  const { default: config } = await import('../next.config.mjs'), [, r] = await config('phase-development-server').redirects(); assert.deepEqual([r.source, r.has[0].value, r.destination], ['/api/x', 'localhost', 'http://127.0.0.1:4175/api/x'])
})

test('la dirección de antes lleva a la nueva, con su ruta, menos la copia de cada noche', async () => {
  const { default: config } = await import('../next.config.mjs'), [r, ...mas] = await config('phase-production-build').redirects(); assert.deepEqual(mas.map(x => x.source), ['/concursos/lema'])
  assert.deepEqual([r.has, r.destination, r.permanent], [[{ type: 'host', value: 'republicadelsimcluster.vercel.app' }], `${PUBLICA}/:ruta`, false]);
  const { crons: [{ path }] } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')), va = new RegExp(`^${r.source.replace(':ruta', '')}$`); assert.deepEqual(['/', '/mapa', '/u/ana-1', '/api/copias', path].map(x => va.test(x)), [true, true, true, true, false], 'Vercel la pide ahí y no sigue los desvíos')
  assert.ok(!PUBLICA.includes(r.has[0].value), 'si fueran la misma, no acabaría nunca')
})

test('ninguna otra página puede enseñar esta dentro de la suya', async () => {
  const { default: config } = await import('../next.config.mjs'), [r, ...mas] = await config('phase-production-build').headers(); assert.deepEqual([r.source, mas], ['/:ruta*', []])
  assert.deepEqual(r.headers, [{ key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }])
})

test('lo que va al navegador no importa nada del servidor, y de src/ solo instrumentation.js carga desarrollo/', async () => {
  const src = new URL('../src/', import.meta.url), ficheros = readdirSync(src, { recursive: true }).filter(f => /\.jsx?$/.test(f)); assert.ok(ficheros.length > 60)
  const importan = async (que, l) => { const r = []; for (const f of l) if (que.test(await readFile(new URL(f.split('/').map(encodeURIComponent).join('/'), src), 'utf8'))) r.push(f); return r }
  assert.deepEqual(await importan(/(from|import\()\s*'[^']*\/servidor\//, ficheros.filter(f => /^(componentes|lib\/comun)\//.test(f))), []); assert.deepEqual(await importan(/(from|import\(?)\s*'[^']*\/desarrollo\//, ficheros), ['instrumentation.js'])
})

test('lo de pega no llega a producción', async () => {
  const lee = f => readFile(new URL(`../${f}`, import.meta.url), 'utf8'); assert.match(await lee('src/instrumentation.js'), /NODE_ENV === 'development'[^\n]*import\('\.\.\/desarrollo\//)
  const { default: config } = await import('../next.config.mjs'); assert.equal(config('phase-production-build').turbopack, undefined)
  const { resolveAlias: dePega } = config('phase-development-server').turbopack; assert.deepEqual(Object.keys(dePega), ['@vercel/blob', 'postgres'], 'en local no se toca ninguno de los dos de verdad'); for (const f of Object.values(dePega)) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f)
  const { dependencies, devDependencies } = JSON.parse(await lee('package.json')); assert.ok(dependencies.postgres); assert.ok(!dependencies['@electric-sql/pglite'] && devDependencies['@electric-sql/pglite'], 'el Postgres en memoria es solo de desarrollo')
})
