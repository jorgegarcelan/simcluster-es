// Saca el PNG de cada plantilla de los concursos. Se dibujan en su SVG, en public/plantillas, y al cambiar una hay que volver a pasarlo. Se usa con «npm run plantillas»
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
const AQUI = new URL('../public/plantillas/', import.meta.url), LETRAS = new URL('../src/lib/servidor/fuentes/', import.meta.url)
for (const [f, nombre] of [['special-gothic-expanded-one-latin-400-normal', 'Special Gothic Expanded One'], ['special-gothic-latin-400-normal', 'Special Gothic']]) GlobalFonts.registerFromPath(fileURLToPath(new URL(`${f}.woff2`, LETRAS)), nombre)
for (const f of readdirSync(AQUI).filter(f => f.endsWith('.svg'))) {
  const i = await loadImage(readFileSync(new URL(f, AQUI))), cv = createCanvas(i.width, i.height); cv.getContext('2d').drawImage(i, 0, 0)
  writeFileSync(new URL(f.replace('.svg', '.png'), AQUI), await cv.encode('png')); console.log(f.replace('.svg', '.png'), `${i.width} × ${i.height}`)
}
