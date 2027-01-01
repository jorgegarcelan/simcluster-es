// El buzón y las cifras de cada persona: salen de lo que contesta la web, sin guardar nada
import test from 'node:test'
import assert from 'node:assert/strict'
import { cartas, cuantoMas, sinAbrir, tuyas } from '../src/lib/comun/buzon.js'
import { concurso } from '../src/lib/comun/concursos.js'
import { cuentas } from '../src/lib/comun/panel.js'

const AHORA = +new Date(concurso('moneda').hasta) - 9 * 864e5, hace = d => new Date(AHORA - d * 864e5).toISOString()
const alguien = (a, d, mas) => ({ a: `demo_${a}`, ver: `/u/demo_${a}`, k: 'Notario/a', j: true, t: hace(d), ...mas }), ana = { a: 'demo_ana', n: 2, t: hace(20), p: '28', k: ['Notario/a de Cables', 'Por los cables'], m: true, j: true, jura: ['juro', hace(20)], abrio: [] }
const GENTE = [alguien('leo', 30, { p: '28' }), alguien('ana', 20, { p: '28' }), alguien('eva', 10, { p: '28' }), alguien('iker', 10, { p: '28' }), alguien('sol', 3, { p: '08' }), alguien('teo', 1, { p: '28' })]
const candidatura = (a, texto, votos, mas) => ({ id: `id-${a}`, a: `demo_${a}`, ver: '/u/x', texto, votos, t: hace(5), ...mas }), idea = (a, firmas, mas) => ({ id: `i-${a}`, a: `demo_${a}`, ver: '/u/x', etapa: 'concursos', texto: `Idea de ${a}`, t: hace(4), firmas, ultimas: ['demo_leo'], ...mas })
const mira = (g = ana, { concursos = [], ideas = [], gente = GENTE, estrenos = [], postales = [] } = {}) => cartas(g, cuentas({ gente, estrenos, concursos, ideas }, AHORA), concursos, AHORA, postales), ids = (...x) => mira(...x).map(c => c.id)
const moneda = (candidaturas, mas) => [{ id: 'moneda', abierto: true, candidaturas, ...mas }]

test('quien acaba de llegar tiene su alta y su nombramiento, y a quien ya estaba no le falta nada', () => {
  assert.deepEqual(ids({ ...ana, t: hace(0) }), ['retrato', 'cargo', 'alta']); assert.ok(mira()[0].asunto.startsWith('@demo_teo llega')); assert.deepEqual(ids({ ...ana, t: null, k: null }).at(-1), 'alta', 'las primeras personas no tienen fecha')
  const l = mira(); assert.equal(new Set(l.map(x => x.id)).size, l.length); for (const c of l) { assert.ok(c.de && c.icono && c.asunto && c.dice.every(x => typeof x === 'string'), c.id); assert.ok(c.haz[0] && /^[/#]/.test(c.haz[1]), c.id) }
})

test('las llegadas a tu provincia van por días, sin contar las de antes de que llegaras tú ni las de otras', () => {
  const l = mira().filter(c => c.id.startsWith('llegan')); assert.deepEqual(l.map(c => c.v), [1, 2]); assert.deepEqual(l[1].gente.map(g => g.a), ['demo_eva', 'demo_iker']); assert.ok(!JSON.stringify(l).includes('demo_leo') && !JSON.stringify(l).includes('demo_sol'))
  const fuera = [...GENTE, alguien('uma', 2, { p: '00', e: 'PT' }), alguien('gil', 2, { p: '00', e: 'FR' })], enPortugal = { ...ana, p: '00', e: 'PT', frente: true, abrio: [['PT', hace(20)]] }
  assert.deepEqual(ids(enPortugal, { gente: fuera }).slice(0, 2).map(x => x.split(':')[0]), ['llegan', 'abre']); assert.ok(!JSON.stringify(mira(enPortugal, { gente: fuera })).includes('demo_gil'))
})

test('lo pendiente va delante y se va al hacerlo', () => {
  const otra = [candidatura('leo', 'El duro', 3)]; assert.equal(ids(ana, { concursos: moneda(otra) })[0], 'falta:votar:moneda'); assert.ok(!ids(ana, { concursos: moneda([{ ...otra[0], votada: true }]) }).some(x => x.startsWith('falta')))
  assert.ok(!ids(ana, { concursos: moneda(otra, { espera: true }) }).some(x => x.startsWith('falta')), 'mientras espera no hay nada que votar')
  assert.deepEqual(ids({ ...ana, j: false, p: null, sitio: true, k: null }).slice(0, 2), ['falta:sellar', 'falta:empadronarse']); assert.ok(mira({ ...ana, j: false })[0].pendiente)
})

test('las firmas y los votos vuelven a dejar la carta sin abrir, y dice cuántos hay de más', () => {
  const antes = mira(ana, { ideas: [idea('ana', 2)], concursos: moneda([candidatura('ana', 'El token', 1, { mia: true })]) }), leidas = Object.fromEntries(antes.map(c => [c.id, c.v])); assert.equal(sinAbrir(antes).length, antes.length); assert.deepEqual(sinAbrir(antes, leidas), [])
  const luego = sinAbrir(mira(ana, { ideas: [idea('ana', 5)], concursos: moneda([candidatura('ana', 'El token', 2, { mia: true })]) }), leidas); assert.deepEqual(luego.map(c => c.id), ['votos:moneda', 'firmas:i-ana'])
  assert.deepEqual(luego.map(c => cuantoMas(c, leidas[c.id])), ['Un voto más desde que lo miraste.', '3 firmas más desde que lo miraste.']); assert.equal(cuantoMas(luego[0], undefined), ''); assert.equal(cuantoMas(luego[0], 9), '')
})

test('de los votos solo se dice cuántos hay', () => {
  const t = JSON.stringify(mira(ana, { concursos: moneda([candidatura('ana', 'El token', 4, { mia: true }), candidatura('leo', 'El duro', 1, { votada: true })]) })); assert.ok(t.includes('4 votos')); assert.ok(!/has votado|tu voto a/i.test(t))
})

test('se avisa de quién gana, de lo que estrenas y de que el país crece', () => {
  const cerrado = l => moneda(l, { abierto: false, hasta: hace(1) }); assert.equal(mira(ana, { concursos: cerrado([candidatura('ana', 'El token', 4, { mia: true })]) })[0].asunto, 'Has ganado con «El token»'); assert.equal(mira(ana, { concursos: cerrado([candidatura('leo', 'El duro', 4)]) })[0].asunto, 'Ha ganado «El duro»')
  assert.ok(ids(ana, { estrenos: [{ p: '28', t: hace(20), a: 'demo_ana' }, { p: '08', t: hace(3), a: 'demo_sol' }] }).includes('estreno:28')); assert.ok(!ids(ana, { estrenos: [{ p: '08', t: hace(3), a: 'demo_sol' }] }).includes('estreno:08'))
  const cien = Array.from({ length: 120 }, (_, i) => alguien(`n${i}`, 60 - i * .5, { p: '41' })), l = ids({ ...ana, t: hace(20) }, { gente: cien }); assert.ok(l.includes('hito:100')); assert.ok(!l.includes('hito:50'), 'fue antes de que llegara')
})

test('tus cifras cuentan lo tuyo y dicen dónde se mueve cada una', () => {
  const concursos = moneda([candidatura('ana', 'El token', 4, { mia: true })]), ideas = [idea('ana', 2), idea('leo', 9)], l = tuyas(ana, cuentas({ gente: GENTE, concursos, ideas }, AHORA), concursos), de = id => l.find(x => x.id === id)
  assert.deepEqual([de('numero').vale, de('firmas').vale, de('votos').vale, de('provincia').vale], ['2', '2', '4', '1.ª']); assert.equal(de('numero').nota, 'Después han llegado 4 personas'); assert.ok(de('visados').parte > 0 && de('visados').parte <= 1)
  for (const g of [{ ...ana, p: null, sitio: true }, { ...ana, p: '00' }, { ...ana, p: '00', e: 'PT' }, { a: 'demo_nadie', n: 9, abrio: [] }]) for (const x of tuyas(g, cuentas({ gente: GENTE, concursos: [], ideas: [] }, AHORA))) assert.ok(x.vale && x.nota && x.haz.length === 2, x.id)
})

test('las postales llegan por su fecha, con lo que dicen y con quién contestar', () => {
  const postales = [{ id: 'a'.repeat(24), de: { a: 'demo_leo', ver: '/u/demo_leo' }, p: '28', m: 'bar', t: hace(1.5) }, { id: 'b'.repeat(24), de: { a: 'demo_uma' }, p: '00', e: 'PT', m: 'wifi', t: hace(12) }], l = mira(ana, { postales }), suyas = l.filter(c => c.postal)
  assert.deepEqual(suyas.map(c => [c.de, c.asunto, c.haz[1]]), [['Postal de RAMdrid', 'Te escribe @demo_leo', '/postales?a=demo_leo'], ['Postal de Portugal', 'Te escribe @demo_uma', '/postales?a=demo_uma']]); assert.match(suyas[0].dice[0], /enchufes/); assert.ok(l.indexOf(suyas[0]) < l.indexOf(suyas[1])); assert.ok(suyas.every(c => !c.pendiente))
})
