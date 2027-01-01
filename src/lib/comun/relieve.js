// La forma de una provincia en una pieza de latón amarillo, dibujada en un lienzo: la del cartel que enseña X y la de la cabecera de un perfil. En la página es Relieve.jsx
import { GEO } from './geo.js'
import { caja } from './provincia.js'

// Lo que está encima de la mesa echa dos sombras: la que toca y la que se va
export const sombra = (x, f) => { for (const [c, b, y] of [['#000000b3', 60, 30], ['#00000080', 8, 3]]) { x.save(); x.shadowColor = c; x.shadowBlur = b; x.shadowOffsetY = y; f(); x.restore() } }

// El fondo donde va: de noche, con la luz en cx, cy y las líneas de un billete
export function noche(x, w, h, cx, cy, r = w * .6) {
  x.fillStyle = '#03160f'; x.fillRect(0, 0, w, h); const luz = x.createRadialGradient(cx, cy, 0, cx, cy, r), n = Math.ceil((h + 58) / 9); for (const [q, c] of [[0, '#0b5a3c'], [.45, '#07402b'], [1, '#07402b00']]) luz.addColorStop(q, c); x.fillStyle = luz; x.fillRect(0, 0, w, h)
  x.strokeStyle = '#98c1a3'; x.lineWidth = 1; for (let i = 0; i < n; i++) { x.globalAlpha = .05 + .13 * Math.sin(i / (n - 1) * Math.PI); x.beginPath(); for (let X = 0; X <= w; X += 12) x[X ? 'lineTo' : 'moveTo'](X, i * 9 - 25 + 22 * Math.sin(X / 260 + i / 16) + 9 * Math.sin(X / 97 - i / 7)); x.stroke() } x.globalAlpha = 1
}

// cx, cy: su centro. lado: lo que mide por donde más. canto: lo que sobresale
export function enRelieve(x, p, cx, cy, lado, canto = 22) {
  const { x: a, y: b, w, h } = caja(p), k = Math.min(lado / w, lado / h), forma = new Path2D(GEO[p].d)
  x.save(); x.translate(cx - (a + w / 2) * k, cy - (b + h / 2) * k); x.scale(k, k)
  sombra(x, () => { x.fillStyle = '#7a5410'; x.fill(forma) }); for (let i = canto; i > 0; i--) { x.save(); x.translate(0, i / k); x.fillStyle = i > canto - 2 ? '#4e350a' : '#9a6c16'; x.fill(forma); x.restore() }
  const g = x.createLinearGradient(a, b, a + w, b + h); for (const [q, c] of [[0, '#ffe08a'], [.4, '#ffc62e'], [1, '#e9a81c']]) g.addColorStop(q, c); x.fillStyle = g; x.fill(forma)
  x.save(); x.clip(forma); x.strokeStyle = '#a8720f'; x.globalAlpha = .4; x.lineWidth = 1.6 / k; for (let i = -40; i < h * k + 40; i += 9) { x.beginPath(); for (let u = 0; u <= w * k; u += 10) x[u ? 'lineTo' : 'moveTo'](a + u / k, b + (i + 12 * Math.sin(u / 70 + i / 60)) / k); x.stroke() } x.restore()
  x.strokeStyle = '#fff0bf'; x.lineWidth = 2.5 / k; x.lineJoin = 'round'; x.stroke(forma); x.restore()
}
