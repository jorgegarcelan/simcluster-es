// Las líneas de máquina del pie
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import constantes from 'next/constants.js'

test('el pie conoce el nombre que Next da a una página que no existe', () => {
  const [, calladas] = /const CALLADAS = \[(.+)\]/.exec(readFileSync(new URL('../src/componentes/comun/Pie.jsx', import.meta.url), 'utf8'))
  assert.ok(constantes.UNDERSCORE_NOT_FOUND_ROUTE); assert.ok(calladas.includes(`'${constantes.UNDERSCORE_NOT_FOUND_ROUTE}'`), 'si Next lo cambia, vuelve el error de React en esas páginas')
})
