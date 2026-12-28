// El mapa y las firmas de la Constitución: que no se quede nadie fuera
import test from 'node:test'
import assert from 'node:assert/strict'
import { COLUMNAS, RENGLONES, reparte } from '../src/componentes/constitucion/reparte.js'
import { halla } from '../src/componentes/mapa/halla.js'
import { alto, DIBUJOS, nombre, rotulo, SITIOS } from '../src/componentes/mapa/provinciasDelMapa.js'
import { GEO } from '../src/lib/comun/geo.js'

test('cada provincia tiene su dibujo y su nombre', () => {
  assert.equal(Object.keys(GEO).length, 52); assert.deepEqual(Object.keys(DIBUJOS).sort(), Object.keys(SITIOS).sort())
  for (const p in SITIOS) for (const n of [0, 1, 500]) { const { x, lineas } = rotulo(p, n); assert.ok(x > 0 && lineas.every(l => l.texto && l.y > 0), `${p} con ${n}`) }
  assert.equal(alto(0), 0); assert.ok(alto(1) > 0 && alto(2) > alto(1) && alto(5000) <= 24, 'el montón crece, pero no sin tope')
})

test('se busca por el nombre de siempre, por el de la República y por la arroba, con tildes o sin ellas', () => {
  const gente = [{ a: 'demo_lola', p: '28' }, { a: 'Malaquita', p: '08' }, { a: 'sin_casa' }], sale = t => halla(t, gente).map(x => x.g ? `@${x.g.a}` : x.p)
  assert.equal(sale('').length, 53, 'sin escribir nada, todas y Localhost'); assert.equal(sale('malaga')[0], '29'); assert.ok(sale('ma').includes('@Malaquita')); assert.deepEqual(sale(' RAMdrid '), ['28']); assert.deepEqual(sale('@lola'), ['@demo_lola']); assert.deepEqual(sale('@madrid'), []); assert.deepEqual(sale('@'), [])
  assert.deepEqual(sale('palmas'), ['35'], 'una palabra que no es la primera'); assert.equal(halla('@sin_casa', gente)[0].p, 'xx'); assert.deepEqual(sale('zzz'), []); for (const raro of ['[', '(', '\\', '*', '.']) assert.deepEqual(sale(raro).filter(p => !nombre(p).includes(raro)), [], raro)
})

test('todas las firmas salen, una vez cada una, y ninguna provincia se queda sola al pie', () => {
  for (const n of [0, 1, 12, 13, 25, 140, 1000]) {
    const gente = Array.from({ length: n }, (_, i) => ({ a: `demo_${i}`, ...(i % 7 && { p: ['28', '08', '46', '41', '29', '48'][Math.floor(i ** 1.3) % 6] }) })), hojas = reparte(gente), columnas = hojas.flat()
    assert.deepEqual(columnas.flat().flatMap(([, l]) => l.map(x => x.a)).sort(), gente.map(x => x.a).sort(), `con ${n}`); assert.ok(hojas.every(h => h.length <= COLUMNAS))
    for (const c of columnas) { assert.ok(c.reduce((s, [, l]) => s + 1 + l.length, 0) <= RENGLONES); assert.ok(c.every(([, l]) => l.length)) }
  }
})
