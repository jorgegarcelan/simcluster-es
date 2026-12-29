// El taller, donde se dibujan la moneda y el billete, y qué dinero se enseña en el resto de la web
import test from 'node:test'
import assert from 'node:assert/strict'
import { dinero } from '../src/lib/comun/concursos.js'
import { createCanvas, Path2D } from '@napi-rs/canvas'
import { billete, BORDES, DIBUJOS, METALES, moneda, reverso, TINTAS } from '../src/lib/comun/dinero.js'
import { cuentaBillete, cuentaMoneda, cuentaReverso, delBillete, escribe, lee, MUESTRA, PARTES, sortea, VALORES } from '../src/lib/comun/disenos.js'
globalThis.Path2D = Path2D; globalThis.document = { createElement: () => createCanvas(1, 1) } // lo que el dibujo espera del navegador

test('un diseño se lee igual que se escribió, y lo que no se entiende no se dibuja', () => {
  for (let n = 0; n < 500; n++) { const d = { ...sortea(n), leyenda: 'Plus ultrathink' }; assert.deepEqual(lee(escribe(d)), d); assert.deepEqual(sortea(n), sortea(n)) }
  const bueno = `botijo-oro-flor-25-8-3-4${VALORES.map(() => '-azul-pato').join('')} Un trozo de nada`; assert.ok(lee(bueno))
  for (const t of ['', 'El duro', 'botijo-oro-flor-25-azul-50-8-3 Le falta un trozo', 'dragon-oro-flor-25-azul-50-8-3-4 No hay dragones', 'constructor-oro-flor-25-azul-50-8-3-4 Ni trampas', bueno.replace('-pato', '-dragon'), bueno.replace('-azul', '-constructor'), bueno.replace('-pato', ''), bueno.replace('-8-', '-99-'), bueno.replace('-8-', '-08-')]) assert.equal(lee(t), null, t)
  assert.ok(MUESTRA); const antes = lee('botijo-oro-flor-25-rojo-50-8-3-4 De antes'); assert.deepEqual([antes.motivo, antes.tinta50, antes.puntas, antes.cruce, antes.hondura, antes.leyenda], ['botijo', 'rojo', 8, 3, 4, 'De antes'], 'el que se empezó con un solo billete no se pierde'); assert.deepEqual(lee(escribe(antes)), antes)
})

test('lo que se puede elegir se puede dibujar y se le puede contar a quien no lo ve', () => {
  const claves = o => Object.keys(o).sort()
  assert.deepEqual([claves(DIBUJOS), claves(DIBUJOS), claves(BORDES), claves(TINTAS)], [claves(PARTES.motivo), claves(PARTES.reverso), claves(PARTES.forma), claves(PARTES.tinta)]); assert.deepEqual([...claves(METALES), 'dos'].sort(), claves(PARTES.metal))
  for (const [parte, l] of Object.entries(PARTES)) for (const id in l) { const d = { ...delBillete(sortea(1), '50'), [parte]: id }; assert.doesNotMatch(cuentaMoneda(d) + cuentaBillete(d, 'ana') + cuentaReverso(d), /undefined/, `${parte}: ${id}`) }
})

test('los ocho billetes son distintos', () => {
  for (let n = 0; n < 50; n++) { const l = VALORES.map(v => delBillete(sortea(n), v)); assert.equal(l.length, 8); for (const que of ['billete', 'reverso']) assert.equal(new Set(l.map(b => b[que])).size, 8, que); assert.ok(l.every((b, i) => b.tinta !== l[i + 1]?.tinta), 'dos seguidos con la misma tinta') }
})

test('la cara de la moneda lleva el dibujo, y la cruz, cuánto vale', () => {
  const sale = (cruz, x) => { const cv = createCanvas(300, 300); moneda(cv, { ...sortea(1), forma: 'redonda', motivo: 'botijo', vale: '25', leyenda: '', ...x }, { cruz }); return cv.toBuffer('image/png').toString('base64') }
  for (const [cruz, suyo, ajeno] of [[false, { motivo: 'pato' }, { vale: '100' }], [true, { vale: '100' }, { motivo: 'pato' }]]) { assert.notEqual(sale(cruz), sale(cruz, suyo)); assert.equal(sale(cruz), sale(cruz, ajeno)) }
})

test('la frase y el nombre se graban si los hay, y si no, no se pone otra cosa en su lugar', () => {
  const escrito = (dibuja, leyenda, nombre = 'El duro') => { const cv = createCanvas(400, 175), x = cv.getContext('2d'), l = [], de = x.fillText; x.fillText = (t, ...mas) => { l.push(t); de.call(x, t, ...mas) }; dibuja(cv, { ...delBillete(sortea(1), '50'), leyenda }, { nombre, a: 'ana' }); return l }
  assert.equal(escrito(moneda, 'Plus ultrathink').join(''), 'PLUS ULTRATHINK2027'); assert.equal(escrito(moneda, '').join(''), '2027')
  const con = escrito(billete, 'Plus ultrathink'); assert.ok(con.includes('Plus ultrathink')); assert.deepEqual(escrito(billete, ''), con.filter(t => t !== 'Plus ultrathink'))
  const numero = t => /^[0-9A-F]{8}$/.test(t) // el de serie sale del nombre, así que cambia con él
  for (const cara of [billete, reverso]) { const l = escrito(cara, ''); assert.ok(l.includes('El duro')); assert.deepEqual(escrito(cara, '', '').filter(t => !numero(t)), l.filter(t => t !== 'El duro' && !numero(t))) }
})

test('el dinero es el que va ganando, y sin votos no hay ninguno', () => {
  const con = (...candidaturas) => [{ id: 'moneda', candidaturas }], token = { a: 'ana', texto: 'El token', votos: 2, imagenes: ['x'] }
  assert.equal(dinero(), null); assert.equal(dinero(con()), null); assert.equal(dinero(con({ ...token, votos: 0 })), null); assert.deepEqual(dinero(con(token, { a: 'berto', texto: 'El duro', votos: 1 })), token)
})
