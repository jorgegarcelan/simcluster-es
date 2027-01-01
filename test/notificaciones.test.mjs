// Lo que le salta a cada persona al entrar, y cuándo
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { cartas } from '../src/lib/comun/buzon.js'
import { concurso } from '../src/lib/comun/concursos.js'
import { dicha, NOVEDADES, notificaciones, visita } from '../src/lib/comun/notificaciones.js'
import { cuentas } from '../src/lib/comun/panel.js'
import { PROVINCIAS, rutaDe } from '../src/lib/comun/provincias.js'

const AHORA = +new Date(concurso('dnia').hasta) + 20 * 864e5, MIN = 6e4, DIA = 864e5, hace = d => new Date(AHORA - d * DIA).toISOString()
const alguien = (a, d, mas) => ({ a: `demo_${a}`, ver: `/u/demo_${a}`, k: 'Notario/a', j: true, t: hace(d), p: '08', ...mas }), ana = { a: 'demo_ana', n: 2, t: hace(20), p: '28', k: ['Notario/a de Cables', 'Por los cables'], m: true, j: true, jura: ['juro', hace(20)], abrio: [] }
const GENTE = [alguien('leo', 30), alguien('ana', 20, { p: '28' }), alguien('eva', 10), alguien('sol', 2)]
const idea = (a, d, firmas = 0, mas) => ({ id: `i-${a}`, a: `demo_${a}`, ver: '/u/x', etapa: 'concursos', texto: `Idea de ${a}`, t: hace(d), firmas, ultimas: [], ...mas })
const pais = mas => ({ gente: GENTE, embajadas: [], estrenos: [], concursos: [], ideas: [], postales: [], ...mas })
const salta = (m, r = pais(), { g = ana, leidas, ruta = '/mapa', ahora = AHORA } = {}) => notificaciones({ g, r, leidas, m, ruta, ahora, cartas: cartas(g, cuentas(r, ahora), r.concursos, ahora, r.postales) })
const hizo = (d, v = {}) => visita({ a: 'demo_ana', u: AHORA - d * DIA, i: AHORA - d * DIA, d: hace(d + 1), v }, ana, AHORA)
const de = (l, que) => l.find(x => x.id.startsWith(que))

test('una visita dura mientras se sigue mirando la web, y la siguiente cuenta los cambios desde la última vez', () => {
  const uno = visita(null, ana, AHORA); assert.equal(uno.d, ana.t, 'la primera vez, desde que llegó'); assert.ok(uno.primera)
  const sigue = visita(uno, ana, AHORA + 20 * MIN); assert.deepEqual([sigue.i, sigue.d, sigue.u], [uno.i, uno.d, AHORA + 20 * MIN])
  const otra = visita(sigue, ana, AHORA + DIA); assert.equal(otra.d, new Date(AHORA + 20 * MIN).toISOString()); assert.equal(otra.i, AHORA + DIA); assert.ok(!otra.primera)
  assert.deepEqual(visita({ ...otra, v: { x: [1, 1] }, calla: true }, { ...ana, a: 'demo_eva' }, AHORA).v, {}, 'si entra otra persona, a ella no se le ha dicho nada'); assert.ok(visita({ ...otra, calla: true }, { ...ana, a: 'demo_eva' }, AHORA).calla, 'el silencio es del navegador')
  assert.ok(visita(null, { ...ana, t: null }, AHORA).d, 'las primeras personas no tienen fecha')
})

test('lo que ha cambiado se cuenta desde la última visita, sin lo propio, y cada cosa lleva a lo suyo', () => {
  const x = de(salta(hizo(5), pais({ ideas: [idea('leo', 1), idea('eva', 8), idea('ana', 1, 0, { mia: true })], embajadas: [{ e: 'JP', abrio: 'demo_sol', t: hace(2) }], estrenos: [{ p: '08', a: 'demo_sol', t: hace(2) }] })), 'cambios')
  const [, nombre] = PROVINCIAS['08']; assert.equal(x.titulo, 'Mientras no estabas'); assert.match(x.dice, /^Desde el /)
  assert.deepEqual(x.filas, [[`@demo_sol llega a ${nombre}`, '/u/demo_sol'], ['Abre la embajada en Japón', '/embajadas/jp'], [`Se estrena ${nombre}`, rutaDe('08')], ['Una idea de @demo_leo', '/ideas/i-leo']])
  assert.equal(de(salta(hizo(1)), 'cambios'), undefined, 'si no ha pasado nada, no se dice nada'); assert.equal(de(salta(visita(null, ana, AHORA)), 'cambios').titulo, 'Desde que llegaste')
  assert.deepEqual(de(salta(hizo(15)), 'cambios').filas[0], ['2 personas más', '/gente'])
})

test('el concurso que se abre y quien se presenta también son noticia', () => {
  const c = concurso('dnia'), ahora = +new Date(c.desde) + DIA, r = pais({ concursos: [{ id: 'dnia', abierto: true, hasta: c.hasta, candidaturas: [{ id: 'x', a: 'demo_leo', texto: 'El nuestro', votos: 0, t: new Date(ahora - 2 * DIA).toISOString() }] }] }), m = visita({ a: 'demo_ana', u: ahora - 3 * DIA, v: {} }, ana, ahora)
  const f = de(salta(m, r, { ahora, g: { ...ana, t: new Date(ahora - 9 * DIA).toISOString() } }), 'cambios').filas; assert.ok(f.some(([q, a]) => q === `Ya se vota: ${c.titulo}` && a === '/concursos/dnia')); assert.ok(f.some(([q]) => q === '@demo_leo se presenta con «El nuestro»'))
  const antes = +new Date(c.desde) - DIA, en = { ...r, concursos: [{ ...r.concursos[0], espera: true }] }, dichas = Object.fromEntries([...NOVEDADES.map(n => `nuevo:${n.id}`), 'haz:bienvenida', 'haz:firmar'].map(x => [x, [1, antes - DIA]])), x = de(salta(visita({ a: 'demo_ana', u: antes - DIA, v: dichas }, ana, antes), en, { ahora: antes, g: { ...ana, t: new Date(antes - 9 * DIA).toISOString() } }), 'haz'); assert.equal(x.id, 'haz:preparar'); assert.match(x.dice, /Empieza/); assert.equal(x.haz[1], '/concursos/dnia')
})

test('de las cartas salta la que más importa, una vez, y vuelve si cambia lo que cuenta', () => {
  const postal = { id: 'a'.repeat(24), de: { a: 'demo_leo' }, p: '08', m: 'wifi', t: hace(1) }, r = pais({ postales: [postal], ideas: [idea('ana', 5, 3, { mia: true })] }), m = hizo(5), x = de(salta(m, r), 'carta')
  assert.equal(x.titulo, 'Te escribe @demo_leo'); assert.match(x.cita, /wifi/); assert.match(x.dice, /cartas más en tu buzón/); assert.deepEqual(x.haz, ['Abrir el buzón', '/perfil#buzon'])
  const ya = dicha(m, x, AHORA); assert.equal(de(salta(ya, r), 'carta'), undefined); assert.equal(de(salta(ya, pais({ postales: [postal], ideas: [idea('ana', 5, 4, { mia: true })] })), 'carta').titulo, 'Tu idea tiene 4 firmas')
  assert.equal(de(salta(m), 'carta'), undefined, 'su alta y su nombramiento no saltan: ya los conoce')
})

test('se propone una cosa por visita, lo que falta va primero, y lo mismo no vuelve en unos días', () => {
  const r = pais({ ideas: [idea('leo', 30, 1), idea('eva', 30, 5), idea('sol', 30, 9, { firmada: true })] }), g = { ...ana, jura: undefined }, m = hizo(1), x = de(salta(m, r, { g }), 'haz'); assert.equal(x.titulo, 'Te falta jurar el cargo'); assert.equal(x.haz[1], '/jura')
  const ya = dicha(m, x, AHORA); assert.ok(!salta(ya, r, { g }).some(x => /^(haz|nuevo)/.test(x.id)), 'en la misma visita no se propone nada más')
  const luego = (d, v = ya.v) => salta(visita({ ...ya, v, u: AHORA }, g, AHORA + d * DIA), r, { g, ahora: AHORA + d * DIA }).find(x => /^(haz|nuevo)/.test(x.id)); assert.notEqual(luego(1).id, x.id); assert.equal(luego(6).id, x.id)
  const todas = Object.fromEntries(NOVEDADES.map(n => [`nuevo:${n.id}`, [1, 0]])), firma = de(salta(visita({ ...m, v: { ...todas, 'haz:bienvenida': [1, AHORA - DIA] }, u: AHORA - DIA }, ana, AHORA), r), 'haz'); assert.equal(firma.cita, 'Idea de eva', 'la que más firmas lleva de las que no ha firmado'); assert.equal(firma.haz[1], '/ideas/i-eva')
})

test('no manda a la página donde ya está, ni propone nada a quien acaba de llegar', () => {
  const m = { ...hizo(1), v: Object.fromEntries(NOVEDADES.map(n => [`nuevo:${n.id}`, [1, 0]])) }, en = ruta => salta(m, pais(), { ruta }).find(x => x.id.startsWith('haz')).haz[1].split('?')[0]; assert.equal(en('/mapa'), '/postales'); assert.notEqual(en('/postales'), '/postales')
  const sin = { ...ana, jura: undefined }, propone = ruta => salta(m, pais(), { g: sin, ruta }).find(x => x.id.startsWith('haz')).id; assert.equal(propone('/mapa'), 'haz:falta:jurar'); assert.equal(propone('/panel'), 'haz:bienvenida', 'en el panel ya se ve que le falta jurar')
  const nueva = { ...ana, t: new Date(AHORA - 10 * MIN).toISOString(), jura: undefined }; assert.deepEqual(salta(visita(null, nueva, AHORA), pais(), { g: nueva }), [])
  assert.deepEqual(salta({ ...m, calla: true }), [], 'si se silencian, no sale ninguna')
})

test('una novedad solo le sale a quien ya estaba, una vez', () => {
  const [n] = NOVEDADES.filter(x => !x.si), t = +new Date(n.t), g = { ...ana, t: new Date(t - 5 * DIA).toISOString() }, ahora = t + DIA, toca = (g, v = {}) => salta(visita({ a: 'demo_ana', u: t - DIA, v }, g, ahora), pais({ gente: GENTE.map(x => ({ ...x, t: g.t })) }), { g, ahora }).some(x => x.id === `nuevo:${n.id}`)
  assert.ok(toca(g)); assert.ok(!toca(g, { [`nuevo:${n.id}`]: [1, t] })); assert.ok(!toca({ ...g, t: new Date(t + 2 * 36e5).toISOString() }), 'quien llega después ya se la encuentra hecha')
})

test('las novedades van de la última a la primera, con su fecha, y llevan a una página que existe', () => {
  assert.deepEqual(NOVEDADES.map(n => n.t), NOVEDADES.map(n => n.t).sort().reverse()); assert.equal(new Set(NOVEDADES.map(n => n.id)).size, NOVEDADES.length)
  const dibujos = readFileSync('src/componentes/comun/Miniaturas.jsx', 'utf8'); for (const n of NOVEDADES) { assert.equal(new Date(n.t).toISOString(), n.t); assert.ok(existsSync(`src/app${n.haz[1]}/page.jsx`), n.haz[1]); assert.ok(n.dibujo === 'cartera' || dibujos.includes(`'${n.dibujo}'(`), n.dibujo) }
})
