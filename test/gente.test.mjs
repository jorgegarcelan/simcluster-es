// La página de la gente: a quién encuentra el buscador, a quién le toca el cargo del día y qué sale sin nadie
import test from 'node:test'
import assert from 'node:assert/strict'
import { pinta } from './pinta.mjs'

const { cargoDelDia, cuentaCargo, filtra, quienFalta } = await import('../src/lib/comun/gente.js'), { Gente } = await import('../src/componentes/gente/Gente.jsx')
const HOY = Date.UTC(2026, 11, 30, 12), dia = (n, h = 12) => new Date(Date.UTC(2026, 11, n, h)).toISOString(), vive = (a, p, k, t = dia(28), mas) => ({ a, p, k, t, j: true, ver: `/u/${a}-x?v=1`, ...mas })
const GENTE = [vive('ana', '28', 'Inspectora de Pestañas', undefined), vive('berto', '41', 'Notario de Capturas'), vive('carla', '00', 'Guarda del Café', dia(29), { e: 'PT' }), vive('dani', '28', null, dia(29)), { a: 'elsa', t: dia(30, 1), k: 'Vigía de Dominios', ver: '/u/elsa-x?v=1' }]
const halla = (texto, mas) => filtra(GENTE, { texto, ahora: HOY, ...mas }).map(g => g.a)

test('el buscador encuentra por arroba, cargo y provincia, con cualquiera de sus dos nombres y sin acentos', () => {
  assert.deepEqual(halla(''), ['elsa', 'dani', 'carla', 'berto', 'ana'], 'primero quien acaba de llegar'); assert.deepEqual([halla('@Ana'), halla('@madrid'), halla('portugal'), halla('españa')], [['ana'], [], ['carla'], []])
  assert.deepEqual([halla('pestanas'), halla('madrid'), halla('sevimlla'), halla('SEVILLA'), halla('sin cargo'), halla('zzz')], [['ana'], ['dani', 'ana'], ['berto'], ['berto'], ['dani'], []])
  assert.deepEqual(halla('', { cual: 'mia', yo: { p: '28' } }), ['dani', 'ana']); assert.deepEqual(halla('', { cual: 'hoy' }), ['elsa'], 'cuenta el día de aquí, no el del servidor'); assert.deepEqual(halla('vigia', { cual: 'mia', yo: { p: '28' } }), [])
})

test('si se busca una arroba y no está, se le puede citar', () => {
  const falta = (texto, cual = 'toda') => quienFalta(filtra(GENTE, { texto, cual, ahora: HOY }), { texto, cual }); assert.deepEqual([falta('@Fabi_1'), falta('fabi_1'), falta('https://x.com/fabi_1')], ['Fabi_1', 'fabi_1', 'fabi_1'])
  assert.deepEqual([falta('ana'), falta(''), falta('notario mayor'), falta('ana', 'hoy')], [null, null, null, null], 'que no haya llegado hoy no quiere decir que falte')
})

test('el cargo del día dura todo el día, aunque llegue gente, y no le toca a quien no tiene', () => {
  const hoy = cargoDelDia(GENTE, HOY); assert.ok(hoy.k); assert.notEqual(hoy.a, 'elsa', 'quien llega hoy entra en el sorteo de mañana')
  for (let i = 0; i < 20; i++) assert.equal(cargoDelDia([...GENTE, ...Array.from({ length: i }, (_, j) => vive(`n${j}`, '08', `Cargo ${j}`, dia(30)))], HOY + i * 6e5).a, hoy.a)
  const varios = new Set(Array.from({ length: 30 }, (_, i) => cargoDelDia(GENTE, HOY + i * 864e5).a)); assert.ok(varios.size > 1); assert.ok(!varios.has('dani'))
  assert.equal(cargoDelDia([], HOY), undefined); assert.equal(cargoDelDia([vive('ana', '28', 'Una', dia(30))], HOY).a, 'ana', 'el primer día, de quien haya')
  assert.match(decodeURIComponent(cuentaCargo(GENTE[0])).replaceAll('+', ' '), /es Inspectora de Pestañas, de @ana/); assert.match(decodeURIComponent(cuentaCargo(GENTE[0], true)).replaceAll('+', ' '), /es el mío: Inspectora de Pestañas/)
})

test('la página, con gente y sin nadie', () => {
  const h = pinta(Gente, { gente: GENTE, ahora: HOY }); assert.match(h, /5 personas y ni un cargo repetido/); assert.match(h, /El cargo del día/); assert.match(h, /href="\/provincias\/28"/); assert.match(h, /href="\/embajadas\/pt"/); assert.match(h, /Sin provincia todavía/); assert.match(h, /Sin cargo todavía/)
  assert.doesNotMatch(h, /De tu provincia/, 'sin entrar no hay provincia tuya'); assert.doesNotMatch(h, /Ver más/)
  const muchas = pinta(Gente, { gente: Array.from({ length: 61 }, (_, i) => vive(`n${i}`, '08', `Cargo ${i}`)), ahora: HOY }); assert.match(muchas, /Ver más/); assert.ok(!muchas.includes('@n0<') || /El cargo del día.+@n0</.test(muchas))
  const nadie = pinta(Gente, { gente: [], ahora: HOY }); assert.match(nadie, /Todavía no hay nadie/); assert.doesNotMatch(nadie, /type="search"|El cargo del día/)
})

test('el pasaporte de otra persona se presenta en X con su cargo, sin mencionarla y solo si sale en el mapa', async () => {
  const { presenta } = await import('../src/lib/comun/gente.js'), g = { a: 'ana', k: ['Notaria de Cafés Pendientes', 'Da fe'], p: '28', ver: '/u/ana-0a1b2c3d?v=1' }, t = new URL(presenta(g, [g])).searchParams.get('text')
  assert.ok(t.includes(g.k[0]) && t.endsWith(`republicadelsimcluster.tech${g.ver}`), t); assert.doesNotMatch(t, /@|undefined/)
  assert.equal(presenta({ ...g, k: null }, [g]), null); assert.equal(presenta(g, [{ a: 'berto' }]), null, 'se ha quitado del mapa'); assert.equal(presenta(g), null, 'todavía no se sabe')
})
