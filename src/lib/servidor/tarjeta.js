// La tarjeta que enseña X: el mismo DNIA de la página, dibujado con el mismo código, en 1200 × 630.
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage, Path2D } from '@napi-rs/canvas'
import { usaLienzo } from '../comun/grabado.js'
import { dnia, tampon } from '../comun/dnia.js'
import { foto } from './foto.js'

globalThis.Path2D ??= Path2D; usaLienzo(() => createCanvas(1, 1)) // lo que dnia.js y grabado.js esperan del navegador
for (const [f, nombre] of [['special-gothic-latin-400-normal', 'Special Gothic'], ['special-gothic-latin-600-normal', 'Special Gothic'], ['special-gothic-latin-700-normal', 'Special Gothic'], ['special-gothic-expanded-one-latin-400-normal', 'Special Gothic Expanded One'], ['chivo-mono-latin-500-normal', 'Chivo Mono'], ['nothing-you-could-do-latin-400-normal', 'Nothing You Could Do']])
  GlobalFonts.registerFromPath(join(process.cwd(), 'src/lib/servidor/fuentes', `${f}.woff2`), nombre)

export async function tarjeta({ a, n, t, k, p, e, j }) {
  const f = await foto(a), retrato = f && await loadImage(f.b).catch(() => null), fecha = new Date(t), carne = createCanvas(1600, 1000), cv = createCanvas(1200, 630), x = cv.getContext('2d')
  dnia(carne, { arroba: a, numero: n, fecha, cargo: k?.[0], provincia: p, pais: e, ...(retrato && { foto: retrato }) }); tampon(carne.getContext('2d'), fecha, 1, j)
  x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.shadowColor = '#17141f55'; x.shadowBlur = 10; x.shadowOffsetY = 3; x.drawImage(carne, 128, 20, 944, 590)
  return cv.encode('png')
}
