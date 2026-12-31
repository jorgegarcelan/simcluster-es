// De qué están hechas las tarjetas que enseña X: la noche con el grabado de su sección, el papel, el latón y el sobre. Los colores son los de DESIGN.md
import { join } from 'node:path'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { bandera, MONO, texto } from '../comun/dnia.js'
import { WEB } from '../comun/web.js'

export const NOCHE = '#03160f', TINTA = '#17141f', BOLI = '#1b2f6e', AMARILLO = '#ffc62e'
const W = 1200, H = 630
export const papel = (x, X, Y, giro, f) => { x.save(); x.translate(X, Y); x.rotate(giro); f(); x.restore() }
const tramos = (g, l) => { for (const [a, c] of l) g.addColorStop(a, c); return g }

// Los fondos son los grabados de las cabeceras, hechos a esta medida. Si uno no se puede leer, la tarjeta sale igual, sobre la noche
const fondos = new Map()
const fondo = de => { if (!fondos.has(de)) fondos.set(de, loadImage(join(process.cwd(), 'src/lib/servidor/fondos', `${de}.webp`)).catch(e => { console.error('Tarjeta sin su fondo:', e.message) })); return fondos.get(de) }
// Un lienzo con el fondo puesto. de: cuál, de los de fondos/. Sin él, las ondas de la web, con la luz a la derecha
export async function lienzo(de) {
  const cv = createCanvas(W, H), x = cv.getContext('2d'), f = de && await fondo(de); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'
  x.fillStyle = NOCHE; x.fillRect(0, 0, W, H); if (f) { x.drawImage(f, 0, 0, W, H); return { cv, x } }
  x.fillStyle = tramos(x.createRadialGradient(900, 250, 0, 900, 250, 700), [[0, '#0b5a3c'], [.45, '#07402b'], [1, '#07402b00']]); x.fillRect(0, 0, W, H)
  x.strokeStyle = '#98c1a3'; x.lineWidth = 1; for (let i = 0; i < 70; i++) { x.globalAlpha = .05 + .13 * Math.sin(i / 69 * Math.PI); x.beginPath(); for (let X = 0; X <= W; X += 12) x[X ? 'lineTo' : 'moveTo'](X, i * 10 - 30 + 22 * Math.sin(X / 260 + i / 16) + 9 * Math.sin(X / 97 - i / 7)); x.stroke() }
  x.globalAlpha = 1; return { cv, x }
}
// El de una página: a la izquierda, a oscuras, lo que dice y de dónde es; a la derecha, su objeto
export async function pagina(de) {
  const { cv, x } = await lienzo(de)
  x.fillStyle = tramos(x.createLinearGradient(0, 0, 780, 0), [[0, '#03160fe6'], [.62, '#03160fd0'], [1, '#03160f00']]); x.fillRect(0, 0, 780, H); firma(x)
  return { cv, x, pon: (t, y, mas) => texto(x, t, 64, y, { c: '#fff', max: 500, ...mas }) }
}
function firma(x) { bandera(x, 64, 544, 63, 42); texto(x, new URL(WEB).host, 144, 574, { c: '#fff', p: 600, s: 26 }) }

// El PNG, con los colores de seis en seis: no se nota y pesa casi la mitad. WhatsApp no enseña las que pasan de 600 KB
export function guarda(cv) {
  const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); const d = x.getImageData(0, 0, W, H), b = d.data; for (let i = 0; i < b.length; i++) if (i % 4 < 3) b[i] = Math.round(b[i] / 6) * 6
  x.putImageData(d, 0, 0); return cv.encode('png')
}

// Lo que está encima de la mesa echa dos sombras: la que toca y la que se va
export const sombra = (x, f) => { for (const [c, b, y] of [['#000000b3', 60, 30], ['#00000080', 8, 3]]) { x.save(); x.shadowColor = c; x.shadowBlur = b; x.shadowOffsetY = y; f(); x.restore() } }
// Una hoja, con la luz de arriba a la izquierda. tonos: del que le da la luz al que no
export const HOJA = ['#ffffff', '#fbf9f3', '#d8d1c3'], VOTO = ['#fbe9d3', '#eed3b3', '#c9a881']
export function hoja(x, X, Y, w, h, tonos = HOJA, r = 4) {
  const g = tramos(x.createLinearGradient(X, Y, X + w, Y + h * .8), tonos.map((c, i) => [[0, .36, 1][i], c]))
  sombra(x, () => { x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill() })
}

// El mismo dibujo, de otro color: para las sombras, los cantos y el metal
export function tenido(cv, color) { const s = createCanvas(cv.width, cv.height), x = s.getContext('2d'); x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = typeof color === 'function' ? color(x) : color; x.fillRect(0, 0, s.width, s.height); return s }
// Lo que dibuja f, en latón y sobresaliendo. El reflejo es una habitación clara por arriba y oscura por abajo. de: de qué altura a cuál va, para que una letra lo lleve entero
export function laton(x, w, h, f, de = [0, h]) {
  const cv = createCanvas(w, h); f(cv.getContext('2d'))
  const metal = tenido(cv, x => tramos(x.createLinearGradient(0, de[0], 0, de[1]), [[0, '#fff1c4'], [.24, '#e8c672'], [.5, '#bb8c38'], [.58, '#f8e4ab'], [.8, '#dcb159'], [1, '#a87a2a']]))
  x.drawImage(tenido(cv, '#33030ad9'), 3, 5); x.drawImage(tenido(cv, '#fff6da'), -1, -1.5); x.drawImage(metal, 0, 0)
}

// Un carné de plástico: con su canto y un reflejo que lo cruza. cv: el dibujo. X, Y: su centro
export function carne(x, cv, X, Y, w, giro) {
  const h = w * cv.height / cv.width, y = cv.getContext('2d'); y.save(); y.globalCompositeOperation = 'source-atop'
  y.fillStyle = tramos(y.createLinearGradient(0, 0, cv.width, cv.height * .7), [[.3, '#ffffff00'], [.4, '#ffffff38'], [.52, '#ffffff14'], [.53, '#ffffff00'], [.58, '#ffffff00'], [.585, '#ffffff24'], [.63, '#ffffff00']]); y.fillRect(0, 0, cv.width, cv.height); y.restore()
  const canto = tenido(cv, '#a9c4b6'); papel(x, X, Y, giro, () => { sombra(x, () => x.drawImage(canto, -w / 2 + 2, -h / 2 + 6, w, h)); for (let i = 5; i > 0; i--) x.drawImage(canto, -w / 2 + i * .4, -h / 2 + i, w, h); x.drawImage(cv, -w / 2, -h / 2, w, h) })
}

// El sobre de la República, por delante, como el de Sobre.jsx: la carta la dibuja carta(), que va entre la solapa y el frente. X, Y: la esquina del frente. a: lo que se lee por la ventanilla
export function sobre(x, X, Y, w, h, a, carta) {
  x.save(); x.beginPath(); for (const [i, [u, v]] of [[0, 8], [0, -30], [w * .06, -84], [w * .08, -92], [w * .92, -92], [w * .94, -84], [w, -30], [w, 8]].entries()) x[i ? 'lineTo' : 'moveTo'](X + u, Y + v); x.closePath()
  sombra(x, () => { x.fillStyle = '#d5dae4'; x.fill() }); x.clip(); x.strokeStyle = '#7d8aac'; x.lineWidth = 3; for (let i = -110; i < w + 110; i += 9) { x.beginPath(); x.moveTo(X + i, Y + 10); x.lineTo(X + i + 110, Y - 100); x.stroke() }
  x.restore(); carta(); hoja(x, X, Y, w, h, HOJA, 6)
  bandera(x, X + 36, Y + 34, 66, 44); texto(x, 'República del Simcluster', X + 120, Y + 52, { p: 400, s: 23 }); texto(x, 'Registro Civil', X + 120, Y + 80, { p: 400, s: 23 })
  // La ventanilla: un plástico, con el papel detrás
  const v = [X + w - 440, Y + 24, 404, 84, 14]; x.save(); x.beginPath(); x.roundRect(...v); x.fillStyle = '#ddd6c8'; x.fill(); x.clip(); x.shadowColor = '#2a1a1099'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.lineWidth = 6; x.strokeStyle = '#c9c0ae'; x.beginPath(); x.roundRect(v[0] - 3, v[1] - 3, v[2] + 6, v[3] + 6, 17); x.stroke(); x.shadowColor = 'transparent'
  x.fillStyle = '#ffffff80'; for (const [p, q] of [[150, 60], [226, 16]]) { x.beginPath(); x.moveTo(v[0] + p, v[1]); x.lineTo(v[0] + p + q, v[1]); x.lineTo(v[0] + p + q - 50, v[1] + 84); x.lineTo(v[0] + p - 50, v[1] + 84); x.fill() }
  for (const [i, t] of a.entries()) texto(x, t, v[0] + 26, v[1] + 38 + i * 30, { f: MONO, p: 500, s: 23, max: 356 }); x.restore()
}

// La pluma de Pluma.jsx, con la punta en X, Y
export function pluma(x, X, Y, giro, k) {
  const raya = l => tramos(x.createLinearGradient(0, -20, 0, 20), l), laca = raya([[0, '#494750'], [.17, '#cbcace'], [.27, '#494750'], [.5, TINTA], [.82, TINTA], [1, '#494750']]), oro = raya([[0, '#83622f'], [.24, '#f6e8c8'], [.5, '#e2bd63'], [1, '#83622f']])
  const pinta = (c, d) => { x.fillStyle = c; x.fill(new Path2D(d)) }
  papel(x, X + 12, Y + 20, giro, () => { x.scale(k, k); x.globalAlpha = .4; x.filter = 'blur(7px)'; pinta('#2a1a10', 'M0 0C20-4 40-14 64-14L106-19H330C362-19 384-12 384 0C384 12 362 19 330 19H106L64 14C40 14 20 4 0 0Z') })
  papel(x, X, Y, giro, () => { x.scale(k, k); pinta(oro, 'M0 0C10-3 22-6 34-11C44-15 54-15 66-14V14C54 15 44 15 34 11C22 6 10 3 0 0Z'); x.strokeStyle = '#2a1a10'; x.lineWidth = 1.2; x.stroke(new Path2D('M2 0H40')); x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(41, 0, 2.4, 0, 7); x.fill()
    pinta(laca, 'M62-14C76-13 92-15 106-18V18C92 15 76 13 62 14Z'); pinta(laca, 'M112-20H330C364-20 384-12 384 0C384 12 364 20 330 20H112Z'); pinta(oro, 'M105-20.5H113V20.5H105ZM288-21H293V21H288ZM296-21H304V21H296Z') })
}
