// El taller, donde se dibujan la moneda y el billete, y qué dinero se enseña en el resto de la web
import test from 'node:test'
import assert from 'node:assert/strict'
import { dinero } from '../src/lib/comun/concursos.js'
import { BORDES, DIBUJOS, METALES, TINTAS } from '../src/lib/comun/dinero.js'
import { cuentaBillete, cuentaMoneda, cuentaReverso, escribe, lee, MUESTRA, PARTES, sortea } from '../src/lib/comun/disenos.js'

test('un diseño se lee igual que se escribió, y lo que no se entiende no se dibuja', () => {
  for (let n = 0; n < 500; n++) { const d = { ...sortea(n), leyenda: 'Plus ultrathink' }; assert.deepEqual(lee(escribe(d)), d); assert.deepEqual(sortea(n), sortea(n)) }
  for (const t of ['', 'El duro', 'botijo-oro-flor-25-azul-50-8-3 Le falta un trozo', 'dragon-oro-flor-25-azul-50-pato-8-3-4 No hay dragones', 'constructor-oro-flor-25-azul-50-pato-8-3-4 Ni trampas', 'botijo-oro-flor-25-azul-50-dragon-8-3-4 Tampoco detrás', 'botijo-oro-flor-25-azul-50-pato-99-3-4 Demasiadas puntas', 'botijo-oro-flor-25-azul-50-pato-08-3-4 Con un cero de más']) assert.equal(lee(t), null, t)
  assert.ok(MUESTRA); assert.deepEqual(lee('botijo-oro-flor-25-azul-50-8-3-4 De antes'), lee('botijo-oro-flor-25-azul-50-escudo-8-3-4 De antes'), 'el que se empezó sin reverso no se pierde')
})

test('lo que se puede elegir se puede dibujar y se le puede contar a quien no lo ve', () => {
  const claves = o => Object.keys(o).sort()
  assert.deepEqual([claves(DIBUJOS), claves(DIBUJOS), claves(BORDES), claves(TINTAS)], [claves(PARTES.motivo), claves(PARTES.reverso), claves(PARTES.forma), claves(PARTES.tinta)]); assert.deepEqual([...claves(METALES), 'dos'].sort(), claves(PARTES.metal))
  for (const [parte, l] of Object.entries(PARTES)) for (const id in l) { const d = { ...sortea(1), [parte]: id }; assert.doesNotMatch(cuentaMoneda(d) + cuentaBillete(d, 'ana') + cuentaReverso(d), /undefined/, `${parte}: ${id}`) }
})

test('el dinero es el que va ganando, y sin votos no hay ninguno', () => {
  const con = (...candidaturas) => [{ id: 'moneda', candidaturas }], token = { a: 'ana', texto: 'El token', votos: 2, imagenes: ['x'] }
  assert.equal(dinero(), null); assert.equal(dinero(con()), null); assert.equal(dinero(con({ ...token, votos: 0 })), null); assert.deepEqual(dinero(con(token, { a: 'berto', texto: 'El duro', votos: 1 })), token)
})
