// Que no se use nada sin importarlo ni definirlo. Compilar no lo dice, y la página se rompe al abrirla
import test from 'node:test'
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

// Lo que lee el código es lo que lleva Next dentro, para no añadir una dependencia. Si al actualizarlo cambia de sitio, esta prueba falla al empezar
const trae = createRequire(import.meta.url), { parse } = trae('next/dist/compiled/babel/parser'), { default: recorre } = trae('next/dist/compiled/babel/traverse')
const RAIZ = new URL('../', import.meta.url)
// Lo que pone el navegador y Node no tiene. Si usas algo nuevo de él, añádelo aquí
const NAVEGADOR = new Set('DOMPoint FileReader Image IntersectionObserver Path2D ResizeObserver addEventListener cancelAnimationFrame createImageBitmap devicePixelRatio document getComputedStyle getSelection history innerHeight innerWidth localStorage location matchMedia removeEventListener requestAnimationFrame scrollTo scrollY sessionStorage window'.split(' '))

// Los nombres que se usan en ese código y no salen de ningún sitio, con su línea
function sueltos(codigo) {
  let l; recorre(parse(codigo, { sourceType: 'module', plugins: ['jsx'] }), { Program(p) { l = Object.entries(p.scope.globals); p.stop() } })
  return l.filter(([n]) => !(n in globalThis) && !NAVEGADOR.has(n)).map(([n, { loc }]) => `${n}, en la línea ${loc.start.line}`)
}

test('se ve lo que falta por importar', () => {
  assert.deepEqual(sueltos('import { A } from "./a.jsx"\nexport const B = ({ c }) => <A><C c={c} />{useD()}</A>\n'), ['C, en la línea 2', 'useD, en la línea 2'])
  assert.deepEqual(sueltos('import { A } from "./a.jsx"\nconst C = () => <p>{document.title}</p>\nexport const B = () => <A><C /></A>\n'), [])
})

test('todo lo que se usa está importado o definido', () => {
  const l = globSync('{src,db,desarrollo,scripts}/**/*.{js,jsx,mjs}', { cwd: RAIZ }); assert.ok(l.length > 100, 'no se están mirando todos los ficheros')
  assert.deepEqual(l.flatMap(f => sueltos(readFileSync(new URL(f, RAIZ), 'utf8')).map(s => `${f}: ${s}`)), [])
})
