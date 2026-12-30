// Las cinco secciones de la barra
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import './pinta.mjs'
const { SECCIONES, seccionDe } = await import('../src/componentes/comun/Barra.jsx')

const paginas = SECCIONES.flatMap(([, , l]) => l.map(([r]) => r))

test('las secciones son cinco, y cada página está en una sola y existe', () => {
  assert.equal(SECCIONES.length, 5) // en el móvil van las cinco abajo, y no caben más
  assert.equal(new Set(paginas).size, paginas.length)
  for (const r of paginas) assert.ok(existsSync(new URL(`../src/app${r}/page.jsx`, import.meta.url)), `la barra lleva a ${r}, que no existe`)
})

test('se sabe en qué sección está cada página', () => {
  const de = r => seccionDe(r)?.[0]
  for (const [nombre, , l] of SECCIONES) for (const [r] of l) assert.equal(de(r), nombre)
  assert.equal(de('/embajadas/ch'), 'País'); assert.equal(de('/concursos/moneda'), 'Participa') // lo que cuelga de una página es de su sección
  for (const r of ['/', '/perfil', '/u/ana-0a1b2c3d', '/mapamundi']) assert.equal(de(r), undefined)
})
