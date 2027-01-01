// El panel: qué datos salen del servidor, cómo se hacen las cuentas y qué se le propone a cada cual
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as almacen from '../desarrollo/almacen.mjs'
import { pega } from '../desarrollo/pega.mjs'
import { sql, vacia } from './base.mjs'
import { pinta } from './pinta.mjs'

const L = await import('../src/lib/servidor/lista.js'), { GET } = await import('../src/app/api/panel/route.js'), { GET: fundadores } = await import('../src/app/api/fundadores/route.js')
const { aQuien, boletin, cerca, cuentaDerbi, cuentaIndicador, cuentas, curva, derbi, estreno, FUNDACION, hito, indicadores, inflacion, num, ganas, numero, pct, tareas } = await import('../src/lib/comun/panel.js'), { PROVINCIAS } = await import('../src/lib/comun/provincias.js'), { GEO } = await import('../src/lib/comun/geo.js'), { CONCURSOS } = await import('../src/lib/comun/concursos.js')
const { SALTA, alPanel } = await import('../src/componentes/comun/alPanel.js'), { Dentro } = await import('../src/componentes/portada/Dentro.jsx')
const { TeToca } = await import('../src/componentes/panel/TeToca.jsx'), { Cifras } = await import('../src/componentes/panel/Cifras.jsx'), { Agenda } = await import('../src/componentes/panel/Agenda.jsx'), { Actualidad } = await import('../src/componentes/panel/Actualidad.jsx'), { Poder } = await import('../src/componentes/panel/Poder.jsx')
beforeEach(async () => { almacen.vacia(); await vacia(); pega.github = { commits: [], issues: [] } })

const clave = a => createHash('md5').update(a).digest('hex'), pide = async () => { const r = await GET(); return { c: r.status, cache: r.headers.get('cache-control'), ...await r.json() } }
const HOY = Date.UTC(2026, 11, 30, 12), dia = n => new Date(Date.UTC(2026, 11, n, 12)).toISOString()
const vive = (a, p, mas) => ({ a, p, k: `Cargo de ${a}`, j: true, jura: ['juro', dia(28)], t: dia(28), ...mas }), idea = (id, mas) => ({ id, a: 'berto', ver: '/u/berto-x?v=1', texto: 'Que haya siesta.', t: dia(29), firmas: 0, ultimas: [], ...mas })
const moneda = (candidaturas = [], mas) => ({ id: 'moneda', abierto: true, hasta: '2027-01-17T23:59:59+01:00', candidaturas, ...mas }), candidata = (texto, votos, mas) => ({ id: `c-${texto}`, a: 'carla', ver: '/u/carla-x?v=1', texto, votos, t: dia(29), ...mas })
const cuenta = (gente, mas) => cuentas({ gente, ideas: [], concursos: [moneda()], ...mas }, HOY), cual = (c, id) => indicadores(c).find(x => x.id === id), que = (g, c, mias = true) => tareas(g, c, mias).map(x => x.id)

// ---------- Lo que sale del servidor
test('salen quienes están en el mapa, por orden de llegada y con cuándo llegaron, y las embajadas abiertas', async () => {
  for (const a of ['ana', 'berto', 'carla']) await L.entra(a, null, clave(a))
  await L.situa('ana', clave('ana'), '28'); await L.situa('berto', clave('berto'), '00', 'p', 'PT'); await sql`update republica.personas set alta = null where id = 'ana'`; await L.muestra('carla', clave('carla'), false)
  const { c, cache, gente, embajadas } = await pide(); assert.equal(c, 200); assert.match(cache, /s-maxage=15/)
  assert.deepEqual(gente.map(({ a, p, e, j, t }) => [a, p, e, j, typeof t]), [['ana', '28', undefined, true, 'undefined'], ['berto', '00', 'PT', true, 'string']], 'quien se quita del mapa no sale, y las primeras personas no tienen fecha')
  assert.deepEqual(embajadas.map(({ e, abrio, t }) => [e, abrio, typeof t]), [['PT', 'berto', 'string']])
  await L.muestra('berto', clave('berto'), false); const [portugal] = (await pide()).embajadas; assert.ok(portugal && !('abrio' in portugal), 'ni en la embajada que abrió')
  const claves = new Set(gente.flatMap(g => Object.keys(g))); assert.deepEqual([...claves].filter(k => !['a', 'p', 'k', 'ver', 'e', 'j', 't'].includes(k)), [], 'nada más que lo del mapa y la fecha')
})

test('la deuda son los avisos abiertos, sin las PR, y si GitHub no los da no sale', async () => {
  const pregunta = async () => (await (await fundadores()).json()).avisos
  pega.github.issues = [{ title: 'uno' }, { title: 'dos' }, { title: 'una PR', pull_request: {} }]; assert.equal(await pregunta(), 2)
  assert.equal(cual(cuenta([vive('ana', '28')], { avisos: 2 }), 'deuda').vale, '2'); assert.equal(cual(cuenta([vive('ana', '28')]), 'deuda'), undefined)
})

// ---------- Las cuentas
test('los indicadores salen de la gente, de las ideas y del concurso', () => {
  const gente = [vive('ana', '28', { t: undefined }), vive('berto', '28'), vive('carla', '41', { k: undefined, j: undefined }), vive('dani', '00', { t: dia(30) }), vive('elsa', undefined, { j: undefined, t: dia(30) })]
  const c = cuenta(gente, { ideas: [idea('i1')], concursos: [moneda([candidata('El token', 1), candidata('El duro', 0)])], avisos: 1 }), vale = Object.fromEntries(indicadores(c).map(x => [x.id, x.vale + (x.unidad ?? '')]))
  assert.deepEqual(vale, { poblacion: '5', paro: '20%', pib: '1', participacion: '33,3%', sumergida: '40%', vacias: '50', centralismo: '40%', fuga: '20%', edad: '1día', deuda: '1', gobierno: '0' })
  assert.deepEqual(cual(c, 'poblacion').curva, [1, 3, 3, 5]); assert.equal(cual(c, 'poblacion').nota, '2 más que ayer'); assert.match(cual(c, 'centralismo').nota, new RegExp(PROVINCIAS['28'][1]))
  assert.deepEqual(indicadores(c).filter(x => x.parte < 0 || x.parte > 1), [])
})

test('lo que no ha llegado no sale, y sin nadie no se divide entre cero', () => {
  const c = cuentas({ gente: [] }, HOY), l = indicadores(c); assert.deepEqual(l.map(x => x.id), ['poblacion', 'paro', 'sumergida', 'vacias', 'fuga', 'edad', 'gobierno']); assert.doesNotMatch(JSON.stringify([l, tareas(null, c)]), /NaN|undefined|Infinity/)
})

test('la participación no pasa del 100 %, aunque quien votó se haya quitado del mapa', () => {
  const c = cuenta([vive('ana', '28')], { concursos: [moneda([candidata('El token', 3)])] }); assert.equal(cual(c, 'participacion').vale, '100'); assert.equal(cual(c, 'participacion').parte, 1)
  assert.equal(cual(cuenta([vive('ana', '28')], { concursos: [moneda([], { abierto: false })] }), 'participacion'), undefined, 'sin concurso abierto no hay nada que votar')
})

test('la curva cuenta los días en hora de Madrid, y no pasa de treinta', () => {
  assert.deepEqual(curva([undefined, '2026-12-28T22:59:00Z', '2026-12-28T23:01:00Z'], HOY), [1, 2, 3, 3]); assert.deepEqual(curva([], FUNDACION), [0]); assert.equal(curva([undefined], HOY + 90 * 864e5).length, 30); assert.equal(curva([undefined], HOY + 90 * 864e5)[0], 1)
  assert.equal(numero(FUNDACION), 1); assert.equal(numero(HOY), 4)
})

test('la inflación compara los diez últimos cargos con los de antes, y puede bajar', () => {
  const l = (n, largo) => Array(n).fill('x'.repeat(largo)); assert.equal(inflacion(l(19, 10)), null); assert.equal(inflacion([...l(10, 10), ...l(10, 15)]), .5); assert.equal(inflacion([...l(10, 10), ...l(10, 5)]), -.5)
})

test('contar un indicador en X lleva la cifra y el enlace al panel', () => {
  const texto = new URL(cuentaIndicador(cual(cuenta([vive('ana', '28', { k: undefined })]), 'paro'))).searchParams.get('text'); assert.match(texto, /^Paro en la República del Simcluster: 100\u00a0%\. Una persona sin cargo/); assert.match(texto, /\/panel$/)
  for (const x of indicadores(cuenta([vive('ana', '28')], { avisos: 3 }))) { const t = new URL(cuentaIndicador(x)).searchParams.get('text'); assert.ok(t.length < 260, x.id); assert.doesNotMatch(t, /undefined|NaN|\.\./) }
})

// ---------- Las provincias
test('la más cercana sale del mapa, y a quien vive fuera le toca siempre la misma', () => {
  assert.equal(cerca('28', ['41', '45', '15']), '45'); assert.equal(cerca('28', []), undefined); const todas = Object.keys(GEO); assert.equal(cerca('00', todas, 'Ana'), cerca('00', todas, 'ana')); assert.ok(new Set('ana berto carla dani elsa'.split(' ').map(a => cerca(undefined, todas, a))).size > 1)
})

test('cada provincia se pica con la que tiene por encima o, si va primera, con la que le sigue', () => {
  const por = new Map([['28', 'abcde'], ['41', 'abc'], ['45', 'abc'], ['08', 'a']].map(([p, l]) => [p, [...l]]))
  assert.deepEqual(derbi('28', por), { p: '28', n: 5, puesto: 1, rival: '45', suyos: 3 }); assert.match(cuentaDerbi(derbi('28', por)), /viene detrás, a 2 personas/)
  assert.deepEqual([derbi('41', por).rival, derbi('41', por).suyos], ['45', 3]); assert.match(cuentaDerbi(derbi('41', por)), /desempatar/); assert.match(cuentaDerbi(derbi('08', por)), /va por delante, por 2 personas/)
  assert.equal(derbi('15', por), null, 'no vive nadie'); assert.equal(derbi('28', new Map([['28', ['a']]])), null, 'no hay otra')
})

test('la última provincia estrenada es la que dice la base, y si no se sabe quién fue no se dice nada', () => {
  const gente = ['ana', 'Berto'].map(a => vive(a, '28', { ver: `/u/${a}-x?v=1` })), ultima = estrenos => estreno(cuenta(gente, { estrenos })), sinFecha = { p: '28' }, suya = { p: '41', t: dia(29), a: 'Berto' }
  assert.deepEqual([ultima([sinFecha, suya]).p, ultima([sinFecha, suya]).g.a], ['41', 'Berto'], 'aunque ya no viva allí'); for (const l of [undefined, [sinFecha], [suya, { p: '44', t: dia(30) }], [{ ...suya, a: 'nadie' }]]) assert.equal(ultima(l), null)
  assert.match(pinta(Agenda, { g: null, c: cuenta(gente, { estrenos: [suya] }) }), /La última la estrenó/); assert.doesNotMatch(pinta(Agenda, { g: null, c: cuenta(gente) }), /estrenó/)
})

test('a una provincia que se ha quedado sin nadie no se llega para estrenarla', () => {
  const ana = vive('ana', '28', { m: true }), vacias = Object.keys(GEO).filter(p => p !== '28'), c = cuenta([ana], { estrenos: vacias.map(p => ({ p, t: dia(29) })) }), enX = c => decodeURIComponent(tareas(ana, c).find(x => x.id === 'repoblar').ruta).replaceAll('+', ' ')
  assert.match(enX(cuenta([ana])), /la estrenas tú/); assert.match(enX(c), /no vive nadie ahora mismo\. Si eres de allí, la repueblas tú/); assert.deepEqual([que(null, cuenta([ana])).includes('estrenar'), que(null, c).includes('estrenar')], [true, false])
  assert.match(pinta(Poder, { g: ana, c: cuenta([ana]) }), /Primera persona de /); assert.match(pinta(Poder, { g: ana, c }), /Habitante de /)
})

// ---------- Lo que toca
test('las tareas dependen de lo que le falta a cada cual', () => {
  const ana = vive('ana', '28', { m: true }), c = cuenta([ana, vive('berto', '41')], { ideas: [idea('i1')], concursos: [moneda([candidata('El token', 1)])] })
  assert.deepEqual(que(null, c), ['entrar', 'mirar', 'estrenar']); assert.deepEqual(que(ana, c), ['votar', 'citar', 'firmar', 'proponer', 'repoblar', 'presentarse'])
  assert.deepEqual(que({ ...ana, j: false, k: undefined, sitio: true, p: undefined }, c, false), ['sellar', 'empadronarse', 'citar', 'repoblar'], 'sin entrar con X no se vota, y sin provincia todavía no hay cargo')
  assert.equal(que({ ...ana, k: undefined }, c)[0], 'cargo'); assert.equal(que({ ...ana, p: '00' }, c)[0], 'pais'); assert.ok(!que({ ...ana, p: '00', e: 'PT' }, c).includes('pais'))
  const sin = { ...ana, jura: null }, [jurar] = tareas(sin, cuenta([sin, vive('berto', '41')])); assert.deepEqual([jurar.id, jurar.antes, jurar.luego], ['jurar', '1', '0'], 'lo primero, tomar posesión'); for (const falta of [{ j: false }, { k: undefined }, { sitio: true }]) assert.ok(!que({ ...sin, ...falta }, c).includes('jurar'), 'pero con X, cargo y provincia')
  assert.deepEqual(que({ ...ana, m: false, k: undefined }, c).slice(0, 2), ['salir', 'votar'], 'quien no sale en el mapa no mueve el paro')
  assert.deepEqual(que({ ...ana, m: false, j: false }, c, false), ['sellar', 'salir', 'citar', 'repoblar']); assert.ok(!tareas({ ...ana, m: false, j: false }, c)[0].cifra, 'ni la economía sumergida')
})

test('lo que ya se ha hecho no se vuelve a proponer', () => {
  const ana = vive('ana', '28', { m: true }), hechas = { ideas: [idea('i1', { firmada: true }), idea('i2', { mia: true })], concursos: [moneda([candidata('El token', 1, { votada: true }), candidata('El duro', 0, { mia: true })])] }
  assert.deepEqual(que(ana, cuenta([ana], hechas)), ['citar', 'repoblar'], 'citar no se acaba nunca'); assert.deepEqual(que(ana, cuenta([ana], { ...hechas, concursos: [moneda([candidata('El duro', 0, { mia: true })])] })), ['citar', 'repoblar'], 'a la propia no se le vota')
  const llena = Object.keys(GEO).map((p, i) => vive(`demo_${i}`, p)); assert.deepEqual(que({ ...llena[0], m: true }, cuenta(llena, hechas)), ['citar'], 'sin provincias vacías no hay nada que repoblar')
})

test('cada tarea dice cómo está la cifra y cómo se queda', () => {
  const ana = vive('ana', '28', { m: true }), c = cuenta([ana, vive('berto', '41'), vive('carla', '41', { j: undefined }), vive('dani', '41', { k: undefined })], { ideas: [idea('i1', { firmas: 4 })], concursos: [moneda([candidata('El token', 1)])] })
  const mueve = (g, id) => { const { antes, luego } = tareas(g, c, true).find(x => x.id === id); return [antes, luego] }
  assert.deepEqual(mueve(ana, 'votar'), [pct(1, 3), pct(2, 3)]); assert.equal(tareas(ana, cuenta([ana], { concursos: [moneda([candidata('El token', 4)])] }), true)[0].antes, pct(4, 5), 'aunque quien votó ya no esté en el mapa'); assert.deepEqual(mueve(ana, 'firmar'), ['4', '5']); assert.deepEqual(mueve(ana, 'repoblar'), ['50', '49']); assert.deepEqual(mueve({ ...ana, j: false }, 'sellar'), [pct(1, 4), '0\u00a0%']); assert.deepEqual(mueve({ ...ana, k: undefined }, 'cargo'), [pct(1, 4), '0\u00a0%'])
})

test('si lo público todavía no te cuenta, ninguna cifra baja de cero', () => {
  const ana = vive('ana', '28', { m: true, j: false, k: undefined, sitio: false }), c = cuenta([vive('berto', '41')])
  assert.deepEqual(tareas(ana, c).slice(0, 2).map(x => [x.id, x.antes, x.luego]), [['sellar', '100\u00a0%', '0\u00a0%'], ['cargo', '100\u00a0%', '0\u00a0%']]); assert.doesNotMatch(JSON.stringify(tareas(ana, c)), /"-/)
})

test('a cada cual le toca avisar a alguien de su provincia, y nunca su propia arroba', () => {
  const [ana, berto, carla] = [vive('ana', '28'), vive('berto', '41'), vive('carla', '28')]; assert.equal(aQuien(ana, [ana, berto, carla]).a, 'carla'); assert.equal(aQuien(ana, [ana, berto]).a, 'berto'); assert.equal(aQuien(ana, [vive('Ana', '28')]), undefined)
  assert.deepEqual([4, 99, 100, 940, 1e6].map(hito), [100, 100, 250, 1000, 1000001]); assert.equal(num(1234.56), '1234,6')
})

// ---------- El boletín
test('el boletín cuenta lo último que es público, y nunca quién ha votado', () => {
  const gente = [vive('ana', '28', { t: undefined }), vive('berto', '41', { t: dia(29) })], c = cuenta(gente, { ideas: [idea('i1', { t: '2026-12-30T10:00:00Z' })], embajadas: [{ e: 'PT', t: '2026-12-30T11:00:00Z', abrio: 'Berto' }, { e: 'FR', t: dia(30) }] })
  const l = boletin(c, [moneda([candidata('El token', 9, { t: '2026-12-30T09:00:00Z' })])]); assert.deepEqual(l.map(x => [x.que, x.quien.a]), [['embajada', 'berto'], ['idea', 'berto'], ['candidatura', 'carla'], ['alta', 'berto']])
  assert.doesNotMatch(JSON.stringify(l), /voto/); assert.equal(boletin(c, [], 1).length, 1)
})

// ---------- Lo que se ve
const carnet = l => l.map(g => ({ ...g, ver: `/u/${g.a}-x?v=1` })), ANA = { ...carnet([vive('ana', '28')])[0], m: true, n: 1 }
const todo = (g, c, mias = true) => { const concursos = c.concurso ? [moneda(c.concurso.candidaturas)] : []; return { arriba: pinta(TeToca, { g, c, mias }), cifras: pinta(Cifras, { c }), agenda: pinta(Agenda, { g, c }), actualidad: pinta(Actualidad, { g, c, concursos, firma() {} }), poder: pinta(Poder, { g, c }) } }

test('lo que lleva a otra tarjeta del panel encuentra la tarjeta', () => {
  const gente = carnet([vive('ana', '28'), vive('berto', '41', { k: undefined })]), c = cuenta(gente, { ideas: [idea('i1', { ultimas: [] })], concursos: [moneda([candidata('El token', 1)])], avisos: 1 })
  for (const g of [null, ANA]) { const html = Object.values(todo(g, c)).join(''), van = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]); assert.ok(van.length > 3); for (const id of van) assert.ok(html.includes(` id="${id}"`), `falta #${id}`) }
})

test('con varios concursos abiertos sale el que se cierra antes, y el dinero sigue siendo el de la moneda', t => {
  const inventado = { id: 'himno', titulo: 'El himno del país' }; CONCURSOS.push(inventado); t.after(() => CONCURSOS.splice(CONCURSOS.indexOf(inventado), 1))
  const pronto = { id: 'himno', abierto: true, hasta: '2026-12-31T23:59:59+01:00', candidaturas: [candidata('El silencio', 2)] }, c = cuenta(carnet([vive('ana', '28')]), { concursos: [moneda([candidata('El token', 1)]), pronto] })
  assert.deepEqual([c.concurso.id, c.concurso.quedan, c.moneda.texto], ['himno', 2, 'El token']); const { poder, actualidad } = todo(ANA, c); assert.match(poder, /«El token», en funciones/); assert.match(poder, /El himno del país.+Hay una propuesta\. La plaza se cubre el jueves 31 de diciembre\./); assert.doesNotMatch(poder, /Casa de la moneda|economía/); assert.ok(actualidad)
  const luego = cuenta(carnet([vive('ana', '28')]), { concursos: [moneda([candidata('El token', 1)]), { ...pronto, abierto: false }] }); assert.equal(luego.concurso.id, 'moneda'); assert.match(todo(ANA, luego).poder, /Casa de la moneda/)
  const aplazada = { ...moneda([candidata('El token', 1)]), espera: true }; assert.equal(cuenta(carnet([vive('ana', '28')]), { concursos: [aplazada] }).concurso, undefined, 'el que espera no se puede votar'); assert.equal(cuenta(carnet([vive('ana', '28')]), { concursos: [aplazada, { ...pronto, hasta: '2027-06-30T23:59:59+02:00' }] }).concurso.id, 'himno')
})

test('cada icono va con su texto, y lo que abre X o GitHub se abre aparte', () => {
  const html = Object.values(todo(ANA, cuenta(carnet([ANA, vive('berto', '41')]), { ideas: [idea('i1', { ultimas: ['ana'] })], concursos: [moneda([candidata('El token', 1)])], avisos: 1 }))).join('')
  for (const [svg] of html.matchAll(/<svg[^>]*>/g)) assert.match(svg, /aria-hidden="true"/); for (const [, a, dentro] of html.matchAll(/<a ([^>]*)>(.*?)<\/a>/g)) { if (a.includes('href="http')) assert.match(a, /target="_blank" rel="noopener"/); assert.ok(/aria-label=/.test(a) || dentro.replace(/<[^>]+>/g, '').trim(), `un enlace sin nombre: ${a}`) }
})

test('a quien está en la lista sin haber entrado con X se le dice antes que nada, con un solo botón amarillo', () => {
  const sin = { ...ANA, j: false }, c = cuenta(carnet([{ ...ANA, j: undefined }, vive('berto', '41')]), { ideas: [idea('i1')], concursos: [moneda([candidata('El token', 1)])] }), html = g => pinta(TeToca, { g, c, mias: !!g?.j }), amarillos = t => [...t.matchAll(/class="boton ?">([^<]+)/g)].map(m => m[1])
  for (const g of [sin, { ...sin, k: undefined }, { ...sin, sitio: true, p: undefined }, { ...sin, m: false }]) { assert.match(html(g), /<h2 id="toca">Te falta entrar con\u00a0X/); assert.deepEqual(amarillos(html(g)), ['Entrar con X']); assert.match(html(g), /Tu DNIA|tu DNIA está sin sellar/) }
  assert.match(html({ ...sin, k: undefined }), /Conseguir un cargo/, 'lo demás sigue debajo'); assert.match(html(null), /Entra con X y saca tu DNIA/); assert.deepEqual(amarillos(html(null)), ['Entrar con X'])
  assert.doesNotMatch(html(ANA), /Te falta|Al entrar|\/api\/x/, 'quien ya ha entrado no nota nada')
})

test('de entrar con X solo se promete lo que hoy es verdad', () => {
  const que = (g, mas) => ganas(g, cuenta([], mas)).map(([icono]) => icono), sin = { ...ANA, j: false }
  assert.deepEqual(que(sin), ['sello', 'firma', 'voto', 'ideas', 'movil']); assert.deepEqual(que({ ...sin, m: false }), ['sello', 'voto', 'ideas', 'movil'], 'fuera del mapa no se firma'); assert.deepEqual(que(sin, { concursos: [] }), ['sello', 'firma', 'ideas', 'movil'], 'sin concurso no hay voto')
})

test('avisar a alguien solo se le ofrece a quien ya está, y a una sola persona', () => {
  const c = cuenta(carnet([ANA, vive('berto', '28', { k: undefined, j: undefined }), vive('carla', '41', { k: undefined, j: undefined })]))
  assert.doesNotMatch(todo(null, c, false).agenda, /Avisar a/); const l = [...todo(ANA, c).agenda.matchAll(/Avisar a @(\w+)/g)].map(m => m[1]); assert.deepEqual(l.filter(a => a !== 'berto'), [], 'le toca alguien de su provincia'); assert.equal(l.length, 2)
  assert.match(todo({ ...ANA, k: undefined }, c).agenda, /Conseguir el mío/)
})

test('el panel dice cómo va el voto, pero no quién ha votado', () => {
  const html = Object.values(todo(ANA, cuenta(carnet([ANA, vive('berto', '41')]), { concursos: [moneda([candidata('El token', 2, { votada: true }), candidata('El duro', 1)])] }))).join('')
  assert.match(html, /El token/); assert.match(html, /falta un voto/); assert.match(html, /Ver cómo va/); assert.doesNotMatch(html, /@ana (ha )?vot/)
})

test('con el país vacío o sin parte de los datos, sigue saliendo entero', () => {
  for (const c of [cuentas({ gente: [] }, HOY), cuenta([]), cuenta([], { ideas: undefined }), cuenta(carnet([ANA]), { concursos: undefined })]) for (const g of [null, ANA]) assert.doesNotMatch(Object.values(todo(g, c, false)).join(''), /\bNaN\b|undefined|Infinity|null/)
  assert.match(pinta(Poder, { g: null, c: cuenta([]) }), /class="lapiz">Vacante/, 'lo que no hay sale a lápiz')
})

test('quien tiene el DNIA completo entra por el panel, y a los demás no se les cambia la página', () => {
  const abre = (g, { pathname = '/', hash = '', search = '' } = {}, lista = JSON.stringify(g)) => { let va = null; new Function('location', 'localStorage', SALTA)({ pathname, hash, search, replace: a => { va = a } }, { lista }); return va }
  const ana = { a: 'ana', j: true, k: ['Notario/a', 'x'], jura: ['juro', dia(28)], sitio: false }, faltan = [{ ...ana, j: false }, { ...ana, k: undefined }, { ...ana, sitio: true }]
  assert.equal(abre(ana), '/panel'); for (const g of faltan) { assert.equal(abre(g), null); assert.equal(alPanel(g), false) }
  for (const l of [{ hash: '#x=bien' }, { search: '?x=1' }, { pathname: '/mapa' }, { pathname: '/panel' }]) assert.equal(abre(ana, l), null)
  for (const roto of [undefined, '', 'null', '{', '{"ya":true}']) assert.equal(abre(null, {}, roto), null)
  const portada = g => pinta(Dentro, { lista: { r: { ...g, n: 1 }, avisos: {} } }); assert.match(portada(ana), /href="\/panel"/); assert.doesNotMatch(portada(ana), /Te falta|\/api\/x/)
  const amarillos = g => [...portada(g).matchAll(/class="boton"[^>]*>([^<]+)/g)].map(m => m[1]), [sinX, sinCargo, sinSitio] = faltan
  assert.deepEqual(amarillos(ana), ['Contarlo en X']); assert.deepEqual(amarillos({ ...ana, jura: null }), ['Jurar el cargo'], 'quien no ha jurado, eso antes'); assert.deepEqual(amarillos(sinX), ['Entrar con X']); assert.match(portada(sinX), /href="\/panel"/); assert.match(portada(sinX), /firmas la Constitución/); assert.doesNotMatch(portada({ ...sinX, m: false }), /Constitución/)
  for (const g of [sinCargo, sinSitio]) assert.doesNotMatch(portada(g), /href="\/panel"/); assert.deepEqual(amarillos({ ...sinX, k: undefined, busca: true }), ['Dame un cargo'], 'el cargo va antes'); assert.deepEqual(amarillos({ ...sinX, sitio: true }), ['Seguir'], 'y la provincia, antes que el cargo')
})

test('en el móvil, cada parte del panel tiene su pestaña y su regla: si falta alguna, no se ve', async () => {
  const { readFileSync, globSync } = await import('node:fs'), lee = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), carpeta = 'src/componentes/panel'
  const partes = globSync(`${carpeta}/*.jsx`, { cwd: new URL('..', import.meta.url) }).flatMap(f => [...lee(f).matchAll(/<Parte id="(\w+)"/g)].map(m => m[1])).sort(), panel = lee(`${carpeta}/Panel.jsx`), css = lee(`${carpeta}/panel.module.css`)
  const [, l] = /const PARTES = (\[\[.+\]\])/.exec(panel); assert.deepEqual([...l.matchAll(/\['(\w+)'/g)].map(m => m[1]).sort(), partes)
  for (const id of partes) assert.ok(css.includes(`[data-parte=${id}]>[aria-labelledby=${id}]`), id)
})
