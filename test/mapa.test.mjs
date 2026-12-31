// El mapa y las firmas de la Constitución: que no se quede nadie fuera
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COLUMNAS, RENGLONES, reparte } from '../src/componentes/constitucion/reparte.js'
import { halla } from '../src/componentes/mapa/halla.js'
import { DIBUJOS, ESTRECHA, losQueCaben, mueve, nivel, nombre, rotulo, SITIOS, VISTA } from '../src/componentes/mapa/provinciasDelMapa.js'
import { GEO } from '../src/lib/comun/geo.js'
import { caja } from '../src/lib/comun/provincia.js'

test('cada provincia tiene su dibujo y su nombre', () => {
  assert.equal(Object.keys(GEO).length, 52); assert.deepEqual(Object.keys(DIBUJOS).sort(), Object.keys(SITIOS).sort())
  for (const p in SITIOS) { const { x, lineas } = rotulo(p); assert.ok(x > 0 && lineas.every(l => l.texto && l.y > 0), p) }
  assert.deepEqual([0, 1, 2, 3, 5, 6, 11, 12, 5000].map(nivel), [0, 1, 1, 2, 2, 3, 3, 4, 4], 'cuanta más gente, más clara, hasta un tope')
})

test('Ceuta y Melilla llevan su forma, y no un círculo, a un tamaño que se vea', () => {
  for (const [p, apaisada] of [['51', true], ['52', false]]) {
    const { w, h } = caja(p), puntos = [...GEO[p].d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [+x, +y]), n = puntos.length
    assert.equal(w > h, apaisada, p); assert.ok(Math.max(w, h) > 20 && Math.max(w, h) < 24, p)
    const area = Math.abs(puntos.reduce((s, [x, y], i) => s + x * puntos[(i + 1) % n][1] - puntos[(i + 1) % n][0] * y, 0) / 2); assert.ok(area / (w * h) < .6, `${p} llena su caja como un círculo`)
  }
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

test('en una pantalla estrecha los nombres no se pisan ni se salen, y están la elegida, la tuya y, sin elegir ninguna, donde más gente vive', () => {
  const por = new Map([['28', 17], ['08', 12], ['46', 7], ['41', 6], ['15', 5], ['35', 2], ['07', 1], ['xx', 3]].map(([p, n]) => [p, Array(n).fill({ a: 'demo_lola' })]))
  for (const conFotos of [false, true]) for (const [elegida, tuya] of [['', undefined], ['52', '26'], ['38', '20'], ['xx', '01'], ...Object.keys(GEO).map(p => [p])]) {
    const l = losQueCaben(por, elegida, tuya, conFotos), ids = l.map(x => x.id)
    for (const p of [elegida, !elegida && '28', tuya].filter(p => GEO[p])) assert.ok(ids.includes(p), `falta ${p} con ${elegida}`)
    for (const [i, a] of l.entries()) {
      assert.ok(a.x >= ESTRECHA.x && a.x + a.w <= ESTRECHA.x + ESTRECHA.w && a.y >= ESTRECHA.y && a.y + a.h <= ESTRECHA.y + ESTRECHA.h, `${a.id} se sale`)
      for (const b of l.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} pisa a ${b.id}`)
    }
    assert.ok(l.length > 8 && l.length < 40)
  }
})

test('el recorte del CSS es el mismo que el de los nombres y las fotos', () => {
  const t = readFileSync(new URL('../src/componentes/mapa/territorio.module.css', import.meta.url), 'utf8'), { x, y, w, h } = ESTRECHA
  assert.ok(t.includes(`width:calc(100%*${VISTA.w}/${w})`)); assert.ok(t.includes(`margin:calc(-100%*${y - VISTA.y}/${w}) 0 calc(100%*${y + h - VISTA.y - VISTA.h}/${w}) calc(-100%*${x - VISTA.x}/${w})`))
  assert.ok(t.includes(`.islas{transform:translate(${mueve('35').slice(0, 2).map(n => `${n}px`)})}`)); assert.ok(t.includes(`.raros{transform:translate(${mueve('00').slice(0, 2).map(n => `${n}px`)}) scale(${mueve('00')[2]})}`))
})
