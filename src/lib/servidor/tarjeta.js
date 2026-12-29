// Las tarjetas que enseña X, en 1200 × 630: el mismo DNIA de la página, dibujado con el mismo código, y la placa de una embajada.
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage, Path2D } from '@napi-rs/canvas'
import { usaLienzo } from '../comun/grabado.js'
import { dnia, escudo, tampon, texto, TITULAR } from '../comun/dnia.js'
import { embajada, enLargo } from '../comun/embajadas.js'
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

// La misma de su página. Un nombre largo va en dos líneas, partido por donde queden más parecidas
export function placa({ e, n, t }) {
  const cv = createCanvas(1200, 630), x = cv.getContext('2d'), papel = '#f1ecd9', rojo = '#8c0f1e', l = embajada(e).split(' '), largo = (...p) => Math.max(...p.map(s => s.length))
  const partes = l.map((_, i) => [l.slice(0, i).join(' '), l.slice(i).join(' ')]).slice(1).sort((a, b) => largo(...a) - largo(...b)), nombre = l.join(' ').length > 16 && partes[0] || [l.join(' ')], dos = nombre.length > 1
  x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630); x.save(); x.shadowColor = '#17141f55'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = rojo; x.beginPath(); x.roundRect(60, 45, 1080, 540, 20); x.fill(); x.restore()
  x.fillStyle = x.strokeStyle = papel; x.lineWidth = 2; for (const [a, b] of [[88, 73], [1112, 73], [88, 557], [1112, 557]]) { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill() }
  for (const l of [[116, 73, 1084, 73], [116, 557, 1084, 557], [88, 101, 88, 529], [1112, 101, 1112, 529]]) { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke() }
  escudo(x, dos ? 124 : 150, 600, dos ? 150 : 172, papel, rojo); const pon = (t, y, mas) => texto(x, t, 600, y, { c: papel, a: 'center', max: 940, ...mas })
  pon('Embajada de la República en', dos ? 254 : 296, { s: 38 }); x.font = `400 100px ${TITULAR}`; const s = Math.floor(Math.min(dos ? 92 : 132, ...nombre.map(t => 94000 / x.measureText(t).width)))
  for (const [i, t] of nombre.entries()) pon(t, dos ? 344 + i * 88 : 424, { f: TITULAR, p: 400, s })
  pon(`N.º ${n}, abierta el ${enLargo(t)}`, 516, { s: 34 })
  return cv.encode('png')
}
