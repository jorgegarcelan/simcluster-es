// Los avisos de los concursos y los visados del pasaporte: salen de lo que contesta la web, sin guardar nada
import test from 'node:test'
import assert from 'node:assert/strict'
import { avisos, mirado } from '../src/lib/comun/avisos.js'
import { concurso } from '../src/lib/comun/concursos.js'
import { visados } from '../src/lib/comun/visados.js'

const AHORA = +new Date(concurso('moneda').hasta) - 9 * 864e5, hora = n => new Date(AHORA - n * 36e5).toISOString()
const una = (a, texto, votos, mas) => ({ id: `id-${a}`, a, texto, votos, t: hora(5), ...mas }), moneda = (candidaturas, abierto = true) => [{ id: 'moneda', abierto, candidaturas }]
const que = (c, mas) => avisos(c, { ahora: AHORA, ...mas }).map(x => x.que)

test('se avisa de lo que falta por hacer y de lo que ha cambiado', () => {
  assert.deepEqual(que(moneda([una('ana', 'El duro', 1)])), ['abierto'], 'sin entrar, que está abierto'); assert.deepEqual(que(moneda([una('ana', 'El duro', 1)]), { dentro: true }), ['vota'])
  assert.deepEqual(que(moneda([una('ana', 'El duro', 1, { votada: true })]), { dentro: true }), [], 'ya ha votado'); assert.deepEqual(que(moneda([una('ana', 'El duro', 0, { mia: true })]), { dentro: true }), [], 'solo está la suya: no hay a quién votar'); assert.deepEqual(que(moneda([]), { dentro: true }), ['abierto'])
  assert.deepEqual(que(moneda([una('ana', 'El duro', 1)]), { dentro: true, ahora: AHORA + 8 * 864e5 }), ['cierra'], 'queda un día')
  const [voto] = avisos(moneda([una('ana', 'El duro', 3, { mia: true }), una('berto', 'El token', 1, { votada: true })]), { dentro: true, ahora: AHORA, visto: { moneda: { votos: 1, hasta: hora(1), ids: [] } } }); assert.deepEqual([voto.texto, voto.suyo, voto.falta], ['«El duro» tiene 2 votos más.', true, false])
  assert.deepEqual(avisos(moneda([una('ana', 'El duro', 1, { mia: true })], false), { ahora: AHORA }).map(x => x.texto), ['Has ganado con «El duro».']); assert.deepEqual(que(moneda([una('ana', 'El duro', 0)], false)), [], 'sin votos no gana nadie'); assert.deepEqual(avisos([{ id: 'nada', abierto: true, candidaturas: [] }]), [], 'un concurso que ya no está')
  const espera = l => [{ ...moneda(l)[0], espera: true }]; assert.deepEqual(que(espera([una('ana', 'El duro', 1)]), { dentro: true }), [], 'mientras espera no hay nada que votar'); assert.deepEqual(que(espera([una('ana', 'El duro', 1)])), [])
})

test('lo que se acaba de mirar deja de ser nuevo, y lo que llega después vuelve a serlo', () => {
  const antes = moneda([una('ana', 'El duro', 1, { mia: true }), una('berto', 'El token', 0, { votada: true })]), visto = { moneda: mirado(antes[0], avisos(antes, { dentro: true, ahora: AHORA })) }
  assert.deepEqual(que(antes, { dentro: true, visto }), []); const luego = moneda([...antes[0].candidaturas, una('carla', 'La perra', 0, { t: hora(1) })]); assert.deepEqual(que(luego, { dentro: true, visto }), ['nuevas']); assert.match(avisos(luego, { dentro: true, visto, ahora: AHORA })[0].texto, /una candidatura más/)
  assert.deepEqual(que(luego, { dentro: true, visto: { moneda: mirado(luego[0], []) } }), []); assert.equal(mirado(moneda([])[0], []).votos, 0)
})

test('el pasaporte lleva un visado por cada cosa hecha, y solo en el tuyo se ve lo que falta y lo que has votado', () => {
  const ana = { a: 'Ana', n: 3, t: hora(90), p: '28', j: true }, concursos = moneda([una('ana', 'El duro', 2, { mia: true }), una('berto', 'El token', 1, { votada: true })]), ideas = [{ a: 'ana', firmas: 4, mia: true }, { a: 'berto', firmas: 1, firmada: true }]
  const ids = (...x) => visados(...x).map(v => v.id + (v.falta ? ' falta' : '')); assert.deepEqual(ids(ana, { concursos, ideas }), ['entrada', 'constitucion', 'candidatura-moneda', 'ideas'], 'de otra persona no se dice si ha votado'); assert.deepEqual(ids(ana, { concursos, ideas }, true), ['entrada', 'constitucion', 'candidatura-moneda', 'voto-moneda', 'ideas', 'firmas'])
  assert.deepEqual(ids({ a: 'carla', n: 9 }, { concursos: moneda([una('ana', 'El duro', 2)]), ideas: [] }, true), ['entrada', 'constitucion falta', 'candidatura-moneda falta', 'voto-moneda falta', 'ideas falta', 'firmas falta']); assert.deepEqual(ids({ a: 'carla', n: 9 }, { concursos: moneda([una('ana', 'El duro', 2)]), ideas: [] }), ['entrada'])
  assert.deepEqual(ids(ana, {}, true), ['entrada', 'constitucion'], 'de lo que no ha llegado no se dice nada'); assert.equal(visados(ana, { concursos: moneda(concursos[0].candidaturas, false) }).find(v => v.id === 'candidatura-moneda').que, 'gana'); assert.deepEqual(ids({ a: 'carla' }, { concursos: moneda([], false) }, true), ['entrada', 'constitucion falta'], 'en uno cerrado ya no falta nada')
  const espera = moneda([una('ana', 'El duro', 2, { mia: true }), una('berto', 'El token', 1)]); espera[0].espera = true; assert.deepEqual(ids({ a: 'carla' }, { concursos: espera }, true), ['entrada', 'constitucion falta'], 'ni en el que espera'); assert.equal(visados(ana, { concursos: espera }).find(v => v.id === 'candidatura-moneda').que, 'candidatura', 'y todavía no ha ganado nadie')
})
