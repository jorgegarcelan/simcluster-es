// El diseño de la moneda y de los billetes: que se guarde entero, que quepa y que todo lo que se puede elegir se pueda dibujar
import test from 'node:test'
import assert from 'node:assert/strict'
import { comoSeLlama, concurso, CONCURSOS, dinero } from '../src/lib/comun/concursos.js'
import { BORDES, DIBUJOS, METALES, TINTAS } from '../src/lib/comun/dinero.js'
import { cuentaBillete, cuentaMoneda, escribe, lee, LEYENDA, PARTES, pegaDiseno, ROSETA, sortea } from '../src/lib/comun/disenos.js'

test('un diseño se lee igual que se escribió, y todos caben en una candidatura', () => {
  for (let n = 0; n < 500; n++) { const d = { ...sortea(n), leyenda: 'Plus ultrathink' }, t = escribe(d); assert.deepEqual(lee(t), d); assert.equal(pegaDiseno(t), undefined, t); assert.deepEqual(sortea(n), sortea(n)) }
  const largo = Object.values(PARTES).reduce((s, p) => s + 1 + Math.max(...Object.keys(p).map(k => k.length)), 0) + Object.values(ROSETA).reduce((s, [, max]) => s + 1 + String(max).length, 0) + LEYENDA.max
  assert.ok(largo <= 80, `el más largo ocupa ${largo}, y la base de datos admite 80`)
})

test('lo que se puede elegir se puede dibujar y se le puede contar a quien no lo ve', () => {
  const claves = o => Object.keys(o).sort()
  assert.deepEqual([claves(DIBUJOS), claves(BORDES), claves(TINTAS)], [claves(PARTES.motivo), claves(PARTES.forma), claves(PARTES.tinta)]); assert.deepEqual([...claves(METALES), 'dos'].sort(), claves(PARTES.metal))
  for (const [parte, l] of Object.entries(PARTES)) for (const id in l) { const d = { ...sortea(1), [parte]: id }; assert.doesNotMatch(cuentaMoneda(d) + cuentaBillete(d, 'ana'), /undefined/, `${parte}: ${id}`) }
})

test('el dinero es el que va ganando, y si no hay ninguno, uno de muestra', () => {
  const con = (moneda, diseno) => [{ id: 'moneda', candidaturas: moneda }, { id: 'diseno', candidaturas: diseno }], suyo = { a: 'ana', texto: 'pato-cobre-doce-5-rojo-404-9-3-4 En local funciona', votos: 2 }
  const { d: muestra } = dinero(); assert.ok(muestra); assert.deepEqual(dinero(con([], [])), { nombre: '', d: muestra, de: null }); assert.equal(dinero(con([], [{ ...suyo, votos: 0 }])).d, muestra, 'sin votos no va ganando')
  const { nombre, d, de } = dinero(con([{ texto: 'El token', votos: 1 }], [suyo])); assert.deepEqual([nombre, d.motivo, de.a], ['El token', 'pato', 'ana'])
  assert.deepEqual([comoSeLlama(concurso('diseno'), suyo.texto), comoSeLlama(concurso('moneda'), 'El token'), comoSeLlama(concurso('diseno'), 'nada')], ['En local funciona', 'El token', 'Un diseño']); assert.ok(CONCURSOS.some(c => c.taller))
})
