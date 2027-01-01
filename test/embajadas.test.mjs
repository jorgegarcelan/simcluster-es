// Las embajadas: qué país se puede decir, quién abre cada una, quién está al frente y qué pasa cuando esa persona se muda, se quita del mapa o se va
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as almacen from '../desarrollo/almacen.mjs'
import { sql, todo, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), ruta = await import('../src/app/api/lista/route.js'), { GET: mapa } = await import('../src/app/api/mapa/route.js')
const { deRuta, domicilio, embajada, EMBAJADAS, enLargo, ruta: direccion, sitio } = await import('../src/lib/comun/embajadas.js'), { PROVINCIAS } = await import('../src/lib/comun/provincias.js'), { visados } = await import('../src/lib/comun/visados.js')
const { embajadas } = await import('../src/componentes/mapa/provinciasDelMapa.js'), { halla } = await import('../src/componentes/mapa/halla.js'), { reparte } = await import('../src/componentes/constitucion/reparte.js')
const { Embajada, historia } = await import('../src/componentes/embajadas/Embajada.jsx'), { Embajadas } = await import('../src/componentes/embajadas/Embajadas.jsx'), { Dentro } = await import('../src/componentes/portada/Dentro.jsx'), { HasAbierto } = await import('../src/componentes/embajadas/HasAbierto.jsx'), pagina = await import('../src/app/embajadas/[pais]/page.jsx'), { GET: placa } = await import('../src/app/embajadas/[pais]/placa.png/route.js')
beforeEach(async () => { almacen.vacia(); await vacia() })

const clave = a => createHash('md5').update(a).digest('hex')
// Un navegador donde ha entrado esa persona. Entre un cambio y otro pasa un poco, porque la base de pega cuenta en milisegundos
const dentro = async a => {
  await L.entra(a, null, clave(a))
  return async (metodo, datos) => { await new Promise(r => setTimeout(r, 3)); const r = await ruta[metodo](new Request('https://ejemplo.test/api/lista', { method: metodo, headers: { host: 'ejemplo.test', origin: 'https://ejemplo.test', cookie: `sesion=${a}.${clave(a)}` }, ...(datos && { body: JSON.stringify({ arroba: a, ...datos }) }) })); return { c: r.status, ...await r.json() } }
}
const vive = (quien, pais, provincia = '00') => quien('PUT', { provincia, pais })
const frentes = async () => (await L.todas()).filter(g => g.frente).map(g => `${g.e} ${g.a}`).sort()
const abrieron = async () => (await sql`select pais, persona from republica.embajadas order by pais`).map(x => `${x.pais} ${x.persona}`), haceDias = () => sql`update republica.embajadas set abierta = abierta - interval '2 days'`
const enlace = async quien => (await quien('GET')).ver.match(/^\/u\/([^?]+)/)[1], sellos = (g, propio) => visados(g, {}, propio).filter(v => ['embajada', 'abrio'].includes(v.que)).map(v => `${v.que} ${v.e}${v.suya ? ' suya' : ''}`)

test('los países tienen un código, un nombre y, si se lo ponen, el de la República', () => {
  assert.ok(Object.keys(EMBAJADAS).length > 200); assert.ok(!EMBAJADAS.ES)
  for (const [e, [nombre, otro]] of Object.entries(EMBAJADAS)) { assert.match(e, /^[A-Z]{2}$/); assert.ok(nombre && nombre === nombre.trim() && otro !== '', e) }
  assert.equal(new Set(Object.values(EMBAJADAS).map(([n]) => n)).size, Object.keys(EMBAJADAS).length, 'ninguno se repite')
  assert.deepEqual([sitio('00', 'PT'), sitio('00'), sitio('28'), sitio()], [embajada('PT'), 'Localhost', PROVINCIAS['28'][1], undefined]); assert.deepEqual([domicilio('00', 'PT'), domicilio('00'), domicilio('28')], ['Fuera de España, en Portugal', 'Vivo fuera de España', 'Madrid'])
})

test('el país se puede decir o no, y solo si se vive fuera', async () => {
  const ana = await dentro('ana'); let r = await vive(ana, ''); assert.deepEqual([r.c, r.p, r.e, r.frente, r.sitio], [200, '00', null, false, false], 'sin decirlo, en Localhost'); const sin = r.ver
  r = await vive(ana, 'PT'); assert.deepEqual([r.c, r.p, r.e, r.frente], [200, '00', 'PT', true]); assert.notEqual(r.ver, sin, 'cambia la tarjeta de X'); const antes = await todo()
  for (const [pais, provincia] of [['ES'], ['XX'], ['pt'], ['Portugal'], ['toString'], ['__proto__'], [['PT']], [{}], [1], ['PT', '28']]) assert.deepEqual(await vive(ana, pais, provincia), { c: 400, error: 'pais' }, JSON.stringify([pais, provincia]))
  assert.deepEqual(await vive(ana, 'PT', '99'), { c: 400, error: 'provincia' }); assert.equal(await todo(), antes, 'lo que no vale no cambia nada')
  await L.situa('ana', null, '41', 'px'); assert.equal((await ana('GET')).e, 'PT', 'la provincia de su perfil no toca el país')
  r = await vive(ana, undefined); assert.deepEqual([r.p, r.e, r.frente], ['00', null, false], 'se puede dejar de decir')
})

test('quien vuelve a España no deja guardado el país, tampoco con una versión de la web que no sepa de países', async () => {
  const ana = await dentro('ana'), queda = async () => (await sql`select pais, pais_desde from republica.personas`)[0], nada = { pais: null, pais_desde: null }
  await vive(ana, 'PT'); const r = await vive(ana, '', '28'); assert.deepEqual([r.p, r.e, r.frente], ['28', null, false]); assert.deepEqual(await queda(), nada)
  await vive(ana, 'PT'); await sql`update republica.personas set provincia = '28' where id = 'ana'`; assert.deepEqual(await queda(), nada); await assert.rejects(sql`update republica.personas set provincia = '00', pais = 'pt'`, e => e.code === '23514')
})

test('al frente está quien lleva más tiempo, sin mirar el número de su DNIA', async () => {
  const [ana, berto, carla] = [await dentro('ana'), await dentro('berto'), await dentro('carla')]
  assert.equal((await vive(berto, 'PT')).frente, true); assert.equal((await vive(ana, 'PT')).frente, false); assert.equal((await vive(carla, 'MX')).frente, true); assert.deepEqual(await frentes(), ['MX carla', 'PT berto'])
  assert.equal((await vive(berto, 'PT')).frente, true, 'guardar lo mismo no le quita el sitio')
  assert.equal((await vive(berto, 'MX')).frente, false); assert.deepEqual(await frentes(), ['MX carla', 'PT ana'], 'al mudarse, pasa a quien llegó después'); await vive(berto, 'PT'); assert.deepEqual(await frentes(), ['MX carla', 'PT ana'], 'y si vuelve, va detrás')
  await L.quita('ana', null); assert.deepEqual(await frentes(), ['MX carla', 'PT berto'], 'al irse de la lista, lo mismo'); assert.equal((await berto('GET')).frente, true); await vive(carla, '', '28'); assert.deepEqual(await frentes(), ['PT berto'], 'y si no queda nadie, no hay nadie al frente')
})

test('quien abre una embajada lo conserva en su pasaporte aunque se mude o vuelva a España', async () => {
  const [ana, luis] = [await dentro('ana'), await dentro('luis')]; await vive(ana, 'CH'); await vive(luis, 'CH'); await haceDias(); const [{ abierta }] = await sql`select abierta from republica.embajadas`, mira = async () => [sellos(await ana('GET'), true), sellos(await luis('GET'), true)]
  assert.deepEqual(await mira(), [['embajada CH suya'], []]); await vive(ana, '', '28'); assert.deepEqual(await mira(), [['abrio CH'], ['embajada CH']], 'cambia el sello de Ana, y Luis pasa al frente sin haberla abierto')
  assert.deepEqual((await L.compartida(await enlace(ana))).abrio.map(([e, c]) => [e, +new Date(c)]), [['CH', +abierta]], 'también se ve en su pasaporte público, con el día')
  await vive(ana, 'PT'); assert.deepEqual((await mira())[0], ['embajada PT suya', 'abrio CH']); await haceDias(); await vive(ana, 'CH'); assert.deepEqual(await mira(), [['abrio CH', 'abrio PT'], ['embajada CH']], 'si vuelve, va detrás, pero la abrió'); assert.deepEqual(await abrieron(), ['CH ana', 'PT ana'])
  await vive(luis, '', '28'); assert.deepEqual(await mira(), [['embajada CH suya', 'abrio PT'], []])
})

test('a quien ya estaba en Localhost se le recuerda que puede decir el país, y solo a esa persona', async () => {
  const ana = await dentro('ana'), hueco = (g, propio) => visados(g, {}, propio).filter(v => v.que === 'pais').map(v => v.ruta), r = await vive(ana, ''), portada = g => pinta(Dentro, { lista: { r: g, avisos: {} } })
  assert.deepEqual(hueco(r, true), ['#sitio']); assert.deepEqual(hueco(await L.compartida(await enlace(ana)), false), [], 'quien mira su pasaporte no lo ve'); assert.match(portada(r), /href="\/perfil#sitio"/)
  for (const g of [await vive(ana, 'CH'), await vive(ana, '', '28')]) { assert.deepEqual(hueco(g, true), []); assert.doesNotMatch(portada(g), /#sitio/) }
})

test('mudarse antes de un día no cuenta: ni por error ni para juntar sellos', async () => {
  const [ana, luis] = [await dentro('ana'), await dentro('luis')]; for (const e of ['SE', 'NO', 'FI', 'CH']) await vive(ana, e); assert.deepEqual(await abrieron(), ['CH ana'])
  await vive(luis, 'CH'); await vive(ana, '', '28'); assert.deepEqual(await abrieron(), ['CH luis'], 'la abre quien llegó después'); assert.deepEqual(sellos(await ana('GET'), true), []); assert.deepEqual(sellos(await luis('GET'), true), ['embajada CH suya'])
  await vive(luis, ''); assert.deepEqual(await abrieron(), []); await vive(ana, 'CH'); assert.deepEqual(await abrieron(), ['CH ana'])
})

test('quien se va de la lista se va de su embajada, que sigue abierta sin su nombre', async () => {
  const [luis, ana] = [await dentro('luis'), await dentro('ana')]; await vive(ana, 'CH'); await vive(luis, 'CH'); await haceDias(); await ana('DELETE', {}); assert.deepEqual(await abrieron(), ['CH null']); assert.ok(!(await todo()).includes('ana'))
  assert.deepEqual(sellos(await luis('GET'), true), ['embajada CH'], 'quien queda está al frente, pero no la abrió'); const otra = await dentro('ana'); await vive(otra, 'CH'); assert.deepEqual(sellos(await otra('GET'), true), [], 'y si vuelve, empieza de cero')
})

test('quien no sale en el mapa no está al frente de ninguna, y no se nota que está', async () => {
  const [ana, berto] = [await dentro('ana'), await dentro('berto')]; await vive(ana, 'PT'); await vive(berto, 'PT')
  assert.equal((await ana('PUT', { mapa: false })).frente, false); assert.deepEqual(await frentes(), ['PT berto']); const { gente } = await (await mapa()).json(); assert.deepEqual(gente.map(g => [g.a, g.p, g.e]), [['berto', '00', 'PT']])
  const [, u] = (await ana('GET')).ver.match(/^\/u\/([^?]+)/), g = await L.compartida(u); assert.equal(g.frente, false); assert.ok(!visados(g).some(v => v.id === 'embajada'), 'su pasaporte no lleva el visado'); assert.deepEqual(sellos(g), []); await haceDias(); await vive(ana, '', '28'); assert.equal((await L.compartida(u)).abrio, undefined, 'ni dice dónde ha vivido'); assert.deepEqual(sellos(await ana('GET'), true), ['abrio PT'], 'en el suyo sí lo ve'); await vive(ana, 'PT')
  await sql`update republica.personas set pais_desde = pais_desde - interval '1 day' where id = 'ana'`; assert.equal((await ana('PUT', { mapa: true })).frente, true, 'si vuelve a salir, recupera el sitio'); assert.deepEqual(await frentes(), ['PT ana']); assert.deepEqual(visados(await L.compartida(u)).find(v => v.que === 'embajada'), { id: 'embajada', que: 'embajada', e: 'PT', suya: true })
  const carla = await dentro('carla'); await carla('PUT', { mapa: false }); await vive(carla, 'MX'); assert.deepEqual(await abrieron(), ['PT ana'], 'sin salir en el mapa no se abre ninguna'); await carla('PUT', { mapa: true }); assert.deepEqual(await abrieron(), ['MX carla', 'PT ana'])
})

test('al cambiar de arroba en X se conserva la embajada', async () => {
  await L.entra('ana', null, clave('ana'), '77'); await L.situa('ana', null, '00', 'p', 'PT'); const [antes] = await L.todas(); await L.entra('anita', null, clave('anita'), '77'); const [g] = await L.todas(); assert.deepEqual([g.a, g.e, g.et, g.frente], ['anita', 'PT', antes.et, true]); assert.deepEqual(await abrieron(), ['PT anita'])
})

test('en el mapa, de más gente a menos, y al final quien no ha dicho el país', () => {
  const g = (a, e) => ({ a, p: '00', ...(e && { e }) }), gente = [g('uno'), g('dos', 'PT'), g('tres', 'MX'), g('cuatro', 'MX'), g('cinco', 'DE'), g('seis')], orden = (...x) => embajadas(...x).map(([e, l]) => `${e}${l.length}`)
  assert.deepEqual(orden(gente), ['MX2', 'DE1', 'PT1', '2']); assert.deepEqual(orden(gente, 'PT'), ['PT1', 'MX2', 'DE1', '2'], 'la que se busca, delante'); assert.deepEqual(orden(gente, ''), ['2', 'MX2', 'DE1', 'PT1']); assert.deepEqual(orden([]), [])
  const [mx] = halla('mexi', gente); assert.deepEqual([mx.p, mx.e, mx.n], ['00', 'MX', 2], 'se busca con tildes o sin ellas'); assert.deepEqual(halla('francia', gente), [], 'solo salen las que están abiertas'); assert.equal(halla('', gente).length, 53)
  assert.deepEqual(reparte(gente).flat(2).map(([p, l]) => `${p}${l.length}`).sort(), ['002', 'DE1', 'MX2', 'PT1'], 'en la Constitución, cada una por su lado')
})

test('en la placa, el nombre de ningún país pisa lo que lleva encima ni la fecha', async () => {
  const { medio, reparte } = await import('../src/componentes/embajadas/chapa.js')
  // En centésimas del ancho. El rótulo acaba en 29,3 y la fecha empieza en 53,1 en la placa más estrecha, la de 300 px. Una letra con tilde sube .51 de su cuerpo, y una con rabo baja .45
  for (const e of Object.keys(EMBAJADAS)) { const { l, cuerpo } = reparte(embajada(e)), lejos = (l.length - 1) / 2 * .98; assert.ok(medio(l) + cuerpo * (.04 - lejos - .51) > 30.3, `${embajada(e)}, por arriba`); assert.ok(medio(l) + cuerpo * (.04 + lejos + .45) < 52.1, `${embajada(e)}, por abajo`) }
})

// Que pasen n días para todo lo que hay
const pasan = async n => { await sql`update republica.embajadas set abierta = abierta - ${n} * interval '1 day'`; await sql`update republica.embajadores set desde = desde - ${n} * interval '1 day'`; await sql`update republica.personas set pais_desde = pais_desde - ${n} * interval '1 day' where pais is not null` }
const numeros = async () => (await L.embajadas()).map(x => `${x.n} ${x.e}`), frentesDe = async e => (await L.embajadas(e))[0].antes.map(g => g.a)

test('cada embajada lleva el número de cuándo se abrió, y no cambia aunque se vaya todo el mundo', async () => {
  const [ana, luis, mar] = [await dentro('ana'), await dentro('luis'), await dentro('mar')]; await vive(ana, 'CH'); await vive(luis, 'PT'); await vive(mar, 'CH'); assert.deepEqual(await numeros(), ['1 CH', '2 PT']); await pasan(2)
  await vive(ana, 'MX'); await mar('DELETE', {}); assert.deepEqual(await numeros(), ['1 CH', '2 PT', '3 MX']); assert.equal((await L.embajadas('CH'))[0].frente, null); await vive(luis, 'CH'); assert.deepEqual(await numeros(), ['1 CH', '2 PT', '3 MX'], 'volver a tener gente no es abrirla otra vez')
  assert.deepEqual((await L.embajadas('PT')).map(x => x.e), ['PT']); assert.deepEqual(await L.embajadas('FR'), [])
})

test('recorrer países sin parar no deja embajadas, ni gasta números, ni sale en la historia de ninguna', async () => {
  const [luis, ana] = [await dentro('luis'), await dentro('ana')]; await vive(luis, 'CH'); await pasan(2); for (const e of ['SE', 'NO', 'CH', 'FI', 'SE', 'PT']) await vive(ana, e); assert.deepEqual(await numeros(), ['1 CH', '2 PT']); assert.deepEqual(await frentesDe('CH'), ['luis'])
  await ana('DELETE', {}); assert.deepEqual(await numeros(), ['1 CH'], 'tampoco si se va de la lista el mismo día')
  const [mar, eva, leo] = [await dentro('mar'), await dentro('eva'), await dentro('leo')]; await vive(mar, 'PT'); await vive(eva, 'PT'); await mar('DELETE', {}); const [, x] = await L.embajadas(); assert.deepEqual([x.n, x.abrio.a, x.antes.map(g => g.a)], [2, 'eva', ['eva']], 'si ya había alguien más, la abre esa persona, con el mismo número')
  await vive(leo, 'SE'); for (let i = 0; i < 4; i++) { await vive(eva, ['MX', 'NO'][i % 2]); await vive(leo, ['FR', 'SE'][i % 2]) } assert.deepEqual((await L.embajadas()).map(x => x.n), [1, 2, 3], 'ni turnándose dos hacen subir el número'); await pasan(2)
  await vive(luis, 'PT'); await vive(luis, 'CH'); assert.deepEqual(await frentesDe('CH'), ['luis', 'luis'], 'quien deja una que lleva tiempo abierta empieza otra vez, aunque vuelva al momento')
})

test('dos personas que abren a la vez no se llevan el mismo número, y la misma la abre una sola', async () => {
  const gente = await Promise.all(['ana', 'luis', 'mar', 'eva'].map(dentro)), r = await Promise.all(gente.map((g, i) => vive(g, ['CH', 'CH', 'PT', 'MX'][i]))); assert.deepEqual(r.map(x => x.c), [200, 200, 200, 200])
  const l = await L.embajadas(); assert.deepEqual(l.map(x => x.n), [1, 2, 3]); assert.deepEqual(l.map(x => x.e).sort(), ['CH', 'MX', 'PT']); for (const x of l) { assert.equal(x.abrio.a, x.frente.a); assert.deepEqual(x.antes.map(g => g.a), [x.frente.a]) }
})

test('la historia dice quién ha estado al frente y desde cuándo', async () => {
  const [ana, luis] = [await dentro('ana'), await dentro('luis')]; await vive(ana, 'CH'); await vive(luis, 'CH'); assert.deepEqual(await frentesDe('CH'), ['ana'])
  await pasan(5); await vive(ana, '', '28'); await pasan(3); let [x] = await L.embajadas('CH'); assert.deepEqual([x.abrio.a, x.frente.a, x.antes.map(g => g.a), x.gente.map(g => g.a)], ['ana', 'luis', ['ana', 'luis'], ['luis']]); assert.equal(x.frente.t, x.antes[1].t, 'desde que le tocó, no desde que llegó')
  await vive(ana, 'CH'); assert.deepEqual(await frentesDe('CH'), ['ana', 'luis']); await vive(luis, 'PT'); assert.deepEqual(await frentesDe('CH'), ['ana', 'luis', 'ana'], 'si vuelve a tocarle, sale otra vez')
})

test('quitarse del mapa un rato no cambia la historia', async () => {
  const [ana, luis] = [await dentro('ana'), await dentro('luis')]; await vive(ana, 'CH'); await vive(luis, 'CH'); await pasan(5); await ana('PUT', { mapa: false }); assert.deepEqual(await frentesDe('CH'), ['luis']); await ana('PUT', { mapa: true }); assert.deepEqual(await frentesDe('CH'), ['ana'])
})

test('de quien se quita del mapa o se va de la lista no queda nada en la página de su embajada', async () => {
  const [luis, ana] = [await dentro('luis'), await dentro('ana')]; await vive(ana, 'CH'); await vive(luis, 'CH'); await pasan(5); const ve = async () => { const x = await L.embajadas('CH'); return JSON.stringify(x) + pinta(Embajada, { e: 'CH', x: x[0] }) + pinta(Embajadas, { l: x }) }; assert.match(await ve(), /@ana/)
  await ana('PUT', { mapa: false }); const oculta = await ve(); assert.doesNotMatch(oculta, /ana\b/); assert.match(oculta, /Se abre la embajada\./); assert.match(oculta, /@luis/)
  await luis('PUT', { mapa: false }); const nadie = await ve(); assert.doesNotMatch(nadie, /luis/); assert.match(nadie, /Vacante/); await ana('PUT', { mapa: true }); assert.match(await ve(), /@ana<\/a> abre la embajada y se pone al frente\./, 'si vuelve a salir, vuelve a verse')
  await ana('DELETE', {}); assert.doesNotMatch(await ve(), /ana\b/); assert.equal((await sql`select count(*)::int as n from republica.embajadores where persona = 'ana'`)[0].n, 0, 'y de la lista se borra')
})

test('cada embajada tiene su dirección, por el código del país', async () => {
  assert.equal(direccion('CH'), '/embajadas/ch'); for (const e of Object.keys(EMBAJADAS)) assert.equal(deRuta(direccion(e).split('/').pop()), e); for (const v of ['es', 'xx', 'suiza', '', 'c', '__proto__', 'ch ', undefined]) assert.equal(deRuta(v), null, String(v))
  const abre = pais => pagina.default({ params: Promise.resolve({ pais }) }), cabeza = pais => pagina.generateMetadata({ params: Promise.resolve({ pais }) })
  await assert.rejects(abre('xx'), e => /404/.test(e.digest)); await assert.rejects(abre('CH'), e => /NEXT_REDIRECT.*\/embajadas\/ch/.test(e.digest)); assert.deepEqual(await cabeza('xx'), {})
  let c = await cabeza('ch'); assert.equal((await abre('ch')).props.x, null); assert.deepEqual([c.robots, c.openGraph.images[0].url], [{ index: false }, '/og.png'])
  await vive(await dentro('ana'), 'CH'); c = await cabeza('ch'); assert.equal((await abre('ch')).props.x.n, 1); assert.deepEqual([c.robots, c.openGraph.title, c.openGraph.images[0].url], [undefined, 'Embajada de la República en Suiza, n.º 1', '/embajadas/ch/placa.png?v=1']); assert.doesNotMatch(JSON.stringify(c), /ana\b/, 'X se guarda la tarjeta: no lleva a nadie')
})

test('la placa que enseña X', async () => {
  const pide = pais => placa(new Request(`https://ejemplo.test/embajadas/${pais}/placa.png`), { params: Promise.resolve({ pais }) }); for (const v of ['ch', 'xx']) assert.equal((await pide(v)).headers.get('location'), 'https://ejemplo.test/og.png', 'sin abrir, la de la web')
  const ana = await dentro('ana'); for (const e of ['CH', 'CD', 'VC']) { await vive(ana, e); const r = await pide(e.toLowerCase()), b = Buffer.from(await r.arrayBuffer()); assert.equal(r.headers.get('content-type'), 'image/png'); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630]) }
})

test('las páginas, con gente, sin nadie y sin abrir', async () => {
  const ana = await dentro('ana'), una = async () => pinta(Embajada, { e: 'CH', x: (await L.embajadas('CH'))[0] ?? null }), todas = async () => pinta(Embajadas, { l: await L.embajadas() }), hoy = enLargo(new Date())
  assert.match(await todas(), /Todavía no hay ninguna abierta.+La primera/); let h = await una(); assert.match(h, /Sin abrir/); assert.match(h, /Nadie la ha abierto todavía/); assert.doesNotMatch(h, /Historia|N\.º/)
  await vive(ana, 'CH'); h = await una(); assert.match(h.replace(/<[^>]+>/g, ''), new RegExp(`Embajada de la República en SuizaN\\.º 1, abierta el ${hoy}`)); assert.match(h, /Vive allí una persona/); assert.match(await todas(), /href="\/embajadas\/ch".+@ana.+Vive allí una persona.+La siguiente/)
  await pasan(2); await vive(ana, '', '28'); h = await una(); assert.match(h, /Vacante/); assert.match(h, /Ahora no vive allí nadie/); assert.match(h, /@ana<\/a> abre la embajada/, 'quien la abrió sigue en la historia'); assert.match(await todas(), /Vacante/)
})

test('la historia junta en una línea abrirla y ponerse al frente, si fue el mismo día', () => {
  const [t, luego] = ['2026-12-20T10:00:00.000Z', '2026-12-24T10:00:00.000Z'], ana = { a: 'ana' }, luis = { a: 'luis' }, dice = x => historia({ t, ...x }).map(([, g, que]) => `${g?.a ?? ''} ${que}`)
  assert.deepEqual(dice({ abrio: ana, antes: [{ ...ana, t }, { ...luis, t: luego }] }), ['ana abre la embajada y se pone al frente', 'luis se pone al frente']); assert.deepEqual(dice({ abrio: ana, antes: [{ ...ana, t: luego }] }), ['ana abre la embajada', 'ana se pone al frente'])
  assert.deepEqual(dice({ abrio: null, antes: [{ ...luis, t: luego }] }), [' Se abre la embajada', 'luis se pone al frente'])
})

test('al abrir una se puede contar en X, con el enlace a su página', () => {
  const h = pinta(HasAbierto, { e: 'CH' }), { searchParams: q } = new URL(h.match(/href="(https:\/\/x\.com[^"]+)"/)[1].replaceAll('&amp;', '&')); assert.match(h, /Has abierto la embajada en Suiza\./); assert.match(q.get('text'), /^He abierto la embajada de la República en Suiza\.\n\n.+https:\/\/\S+\/embajadas\/ch$/)
  assert.doesNotMatch(pinta(HasAbierto, { e: '' }), /Has abierto|href/)
})
