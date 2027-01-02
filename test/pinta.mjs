// Pinta un componente como lo haría el servidor y devuelve su HTML, para comprobar qué sale y qué no. Hay que importarlo antes que el componente
// El JSX lo traduce el compilador de Next.js, que ya está instalado. Del CSS solo quedan los nombres de las clases
import { readFileSync } from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import { loadBindings, transformSync } from 'next/dist/build/swc/index.js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

await loadBindings()
// Antes de los ganchos: con ellos puestos, Node 24.6 no sabe cargar los módulos CommonJS
for (const m of ['next/link.js', 'next/constants.js', 'next/navigation.js']) createRequire(import.meta.url)(m)
const JSX = { jsc: { target: 'es2022', parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'es6' } }
registerHooks({
  resolve: (que, desde, sigue) => sigue(['next/link', 'next/navigation', 'next/server'].includes(que) ? `${que}.js` : que, desde),
  load(url, como, sigue) {
    if (url.endsWith('.css')) return { format: 'module', shortCircuit: true, source: 'export default new Proxy({}, { get: (_, clase) => clase })' }
    return url.endsWith('.jsx') ? { format: 'module', shortCircuit: true, source: transformSync(readFileSync(new URL(url), 'utf8'), JSX).code } : sigue(url, como)
  },
})
export const pinta = (que, datos) => renderToStaticMarkup(createElement(que, datos))
