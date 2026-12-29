// Saca el PNG de cada plantilla de los concursos y el ejemplo de los billetes. Las plantillas se dibujan en su SVG, en public/plantillas; el ejemplo lo dibuja el taller. Al cambiar una cosa o la otra hay que volver a pasarlo. Se usa con «npm run plantillas»
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createCanvas, GlobalFonts, loadImage, Path2D } from '@napi-rs/canvas'
const AQUI = new URL('../public/plantillas/', import.meta.url), LETRAS = new URL('../src/lib/servidor/fuentes/', import.meta.url)
const letra = (f, nombre) => GlobalFonts.registerFromPath(fileURLToPath(new URL(`${f}.woff2`, LETRAS)), nombre)
letra('special-gothic-expanded-one-latin-400-normal', 'Special Gothic Expanded One'); letra('special-gothic-latin-400-normal', 'Special Gothic')
for (const f of readdirSync(AQUI).filter(f => f.endsWith('.svg'))) {
  const i = await loadImage(readFileSync(new URL(f, AQUI))), cv = createCanvas(i.width, i.height); cv.getContext('2d').drawImage(i, 0, 0)
  writeFileSync(new URL(f.replace('.svg', '.png'), AQUI), await cv.encode('png')); console.log(f.replace('.svg', '.png'), `${i.width} × ${i.height}`)
}

letra('special-gothic-latin-700-normal', 'Special Gothic'); letra('chivo-mono-latin-500-normal', 'Chivo Mono')
globalThis.Path2D = Path2D; globalThis.document = { createElement: () => createCanvas(1, 1) } // lo que el dibujo espera del navegador
const { billete, reverso, serie } = await import('../src/lib/comun/dinero.js'), { sortea } = await import('../src/lib/comun/disenos.js')
for (const [f, cara] of [['serie-anverso.webp', billete], ['serie-reverso.webp', reverso]]) {
  const cv = await serie(cara, { ...sortea(12), leyenda: 'Plus ultrathink' }, { nombre: 'La muestra', a: 'ana' }); writeFileSync(new URL(f, AQUI), await cv.encode('webp', 80)); console.log(f, `${cv.width} × ${cv.height}`)
}
