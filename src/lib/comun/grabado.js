// Retratos grabados a línea, como los de los billetes. Con foto, se graba la foto; sin ella, una figura
export const semilla = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0 }
let crea = () => document.createElement('canvas'); export const usaLienzo = f => { crea = f } // en el servidor no hay document
export const lienzo = (w, h) => Object.assign(crea(), { width: Math.round(w), height: Math.round(h) })

// Sin foto: una figura con luz de estudio, en grises, apoyada abajo y en el centro. El pelo y la ropa salen de la arroba.
function figura(a, forma) {
  const H = Math.min(540, Math.max(480, 400 / forma)), W = H * forma, cv = lienzo(W, H), x = cv.getContext('2d'), n = semilla(a.toLowerCase()), pelo = n % 5, ropa = (n >>> 5) % 3, gris = v => `rgb(${v * 255 | 0} ${v * 255 | 0} ${v * 255 | 0})`
  const luz = (X, Y, R, ...t) => { const g = x.createRadialGradient(X, Y, 4, X, Y, R); t.forEach((v, i) => g.addColorStop(i / (t.length - 1), gris(v))); return g }
  const pinta = (d, f) => { x.fillStyle = f; x.fill(new Path2D(d)) }
  x.translate((W - 400) / 2, H - 480); x.fillStyle = luz(150, 170, Math.max(380, W * .7), .93, .84, .6); x.fillRect(-W, -H, 3 * W, 3 * H)
  if (pelo === 1) pinta('M200 70C122 70 104 132 106 200C108 262 96 300 88 330C130 352 270 352 312 330C304 300 292 262 294 200C296 132 278 70 200 70Z', luz(150, 140, 230, .5, .2, .08))
  if (pelo === 3) { x.fillStyle = luz(190, 50, 50, .5, .16); x.beginPath(); x.arc(200, 66, 38, 0, 7); x.fill() }
  if (pelo === 4) { x.fillStyle = luz(140, 100, 230, .55, .24, .08); for (let i = 0; i < 16; i++) { const q = Math.PI * (.86 + i / 15 * 1.28); x.beginPath(); x.arc(200 + 84 * Math.cos(q), 164 + 82 * Math.sin(q), 30, 0, 7); x.fill() } x.beginPath(); x.arc(200, 160, 92, 0, 7); x.fill() }
  pinta('M160 250H240V370H160Z', luz(170, 300, 90, .72, .5, .3)); pinta('M160 262Q200 316 240 262V300Q200 336 160 300Z', gris(.34))
  pinta('M14 480C18 404 74 372 158 344Q200 392 242 344C326 372 382 404 386 480Z', luz(120, 380, 300, ropa === 2 ? .66 : .5, ropa === 2 ? .42 : .26, .1))
  if (ropa === 0) { pinta('M158 344Q200 392 242 344L200 480Z', gris(.96)); pinta('M192 384H208L216 480H184Z', gris(.22)); pinta('M158 344L128 366L184 480H200Z', luz(140, 380, 120, .42, .16)); pinta('M242 344L272 366L216 480H200Z', luz(230, 380, 120, .3, .1)) }
  if (ropa === 1) { pinta('M152 338C124 352 116 378 130 396Q200 446 270 396C284 378 276 352 248 338Q242 392 200 398Q158 392 152 338Z', luz(150, 370, 150, .62, .3, .14)); x.strokeStyle = gris(.92); x.lineWidth = 5; x.lineCap = 'round'; x.stroke(new Path2D('M172 412V462M228 412V456')) }
  if (ropa === 2) { x.strokeStyle = gris(.3); x.lineWidth = 7; x.stroke(new Path2D('M155 346Q200 400 245 346')) }
  pinta('M200 84C254 84 278 126 276 186C274 246 240 296 200 296C160 296 126 246 124 186C122 126 146 84 200 84Z', luz(166, 160, 172, .93, .84, .6, .3)); x.strokeStyle = gris(.62); x.lineWidth = 7; x.filter = 'blur(5px)'; x.stroke(new Path2D('M142 178Q160 168 178 178M222 178Q240 168 258 178M206 180L212 222Q202 232 192 226M176 254Q200 262 224 254')); x.filter = 'none'
  if (pelo === 0) pinta('M120 176C112 104 148 70 204 70C258 70 288 106 280 176C274 150 262 132 246 124C206 136 160 130 142 124C130 136 124 152 120 176Z', luz(160, 84, 170, .52, .22, .08))
  if (pelo === 1) pinta('M112 214C100 112 146 70 200 70C256 70 300 112 288 214C284 168 262 134 206 116C170 128 124 150 112 214Z', luz(160, 90, 190, .52, .24, .1))
  if (pelo === 2) pinta('M121 160C122 104 152 78 200 78C248 78 278 104 279 160C268 124 244 112 200 112C156 112 132 124 121 160Z', luz(165, 86, 150, .6, .36, .2))
  if (pelo === 3) pinta('M118 184C108 108 150 74 200 74C252 74 292 108 282 184C272 138 246 118 200 118C154 118 128 138 118 184Z', luz(160, 86, 180, .5, .2, .08))
  if (pelo === 4) pinta('M122 172C122 110 156 80 200 80C244 80 278 110 278 172C262 132 236 122 200 122C164 122 138 132 122 172Z', luz(155, 90, 180, .55, .24, .08))
  return cv
}
// Cada línea engorda donde la imagen es oscura (o donde es clara, si la tinta es clara). En las sombras se cruza una segunda trama.
export function grabado(arroba, { w = 286, h = 340, tinta = '#0b5a3c', fondo = null, paso = 4, claro = false, escala = 2, foto = null } = {}) {
  const src = foto ?? figura(arroba, w / h)
  const mw = Math.round(w / 1.5), mh = Math.round(h / 1.5), m = lienzo(mw, mh).getContext('2d', { willReadFrequently: true }), e = Math.max(mw / src.width, mh / src.height); m.fillStyle = '#fff'; m.fillRect(0, 0, mw, mh)
  m.drawImage(src, (mw - src.width * e) / 2, mh - src.height * e, src.width * e, src.height * e)
  const d = m.getImageData(0, 0, mw, mh).data, L = new Float32Array(mw * mh)
  for (let i = 0; i < L.length; i++) L[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255
  if (foto) { const o = L.toSorted(), bajo = o[o.length * .02 | 0], alto = Math.max(bajo + .1, o[o.length * .98 | 0]); for (let i = 0; i < L.length; i++) L[i] = Math.min(1, Math.max(0, (L[i] - bajo) / (alto - bajo))) * .92 + .05 } // con todo su contraste: si no, una foto oscura es una mancha
  const cuanta = (X, Y) => { const i = Math.min(mw - 1, Math.max(0, X / w * mw | 0)), j = Math.min(mh - 1, Math.max(0, Y / h * mh | 0)), l = L[j * mw + i]; return claro ? l : 1 - l }
  const cv = lienzo(w * escala, h * escala), x = cv.getContext('2d'); x.scale(escala, escala); if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, w, h) } x.fillStyle = tinta
  const trama = (ang, sep, grosor, curva) => { // líneas paralelas a «ang», algo curvas, con el grosor que manda la imagen
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.hypot(w, h) / 2
    for (let k = -R; k < R; k += sep) { let arr = [], aba = []
      const suelta = () => { if (arr.length > 1) { x.beginPath(); arr.forEach(([p, q], i) => x[i ? 'lineTo' : 'moveTo'](p, q)); aba.reverse().forEach(([p, q]) => x.lineTo(p, q)); x.fill() } arr = []; aba = [] }
      for (let t = -R; t <= R; t += 1.5) { const v = k + curva * (t / R) ** 2 * R, X = w / 2 + t * c - v * s, Y = h / 2 + t * s + v * c; if (X < -2 || Y < -2 || X > w + 2 || Y > h + 2) { suelta(); continue } const g = grosor(cuanta(X, Y)) / 2; if (g <= .06) { suelta(); continue } arr.push([X + s * g, Y - c * g]); aba.push([X - s * g, Y + c * g]) } suelta() }
  }
  trama(-.2, paso, q => q < .04 ? 0 : paso * (.1 + .72 * q ** 1.15), .16)
  trama(.95, paso * 1.05, q => q < .5 ? 0 : paso * .62 * (q - .5), -.1)
  return cv
}

// El centro de un sello de correos: la filigrana, que se abre desde detrás del óvalo, y dentro el retrato. Cuántas ondas da y cómo se cruzan sale de la arroba, así que no hay dos iguales
const ANCHO = 100, ALTO = 104
export function plancha(a, { marco, tinta, papel, escala = 2, foto = null }) {
  const cv = lienzo(ANCHO * escala, ALTO * escala), x = cv.getContext('2d'), s = semilla(a.toLowerCase()), ondas = 16 + s % 5 * 4, cruza = 1 + (s >>> 5) % 3
  const ovalo = (rx, ry) => { x.beginPath(); x.ellipse(ANCHO / 2, ALTO / 2, rx, ry, 0, 0, 7) }
  x.scale(escala, escala); x.fillStyle = marco; x.fillRect(0, 0, ANCHO, ALTO)
  // Dos juegos de ondas que se cruzan, como las hebras de una trenza
  x.strokeStyle = papel; x.lineWidth = .45
  for (let k = 0; k < 9; k++) for (const lado of [1, -1]) {
    x.beginPath()
    for (let i = 0; i <= 240; i++) {
      const q = i / 120 * Math.PI, r = 1.06 + k * .068 + lado * .046 * Math.cos(ondas * q + k * Math.PI / cruza)
      x[i ? 'lineTo' : 'moveTo'](ANCHO / 2 + 37 * r * Math.cos(q), ALTO / 2 + 46 * r * Math.sin(q))
    }
    x.stroke()
  }
  ovalo(39, 48); x.fillStyle = marco; x.fill(); ovalo(37, 46); x.lineWidth = 1; x.stroke()
  // El retrato se graba casi al tamaño en que se ve: al encoger uno grande, las líneas se emborronan
  ovalo(35, 44); x.fillStyle = papel; x.fill(); x.clip()
  x.drawImage(grabado(a, { w: 70, h: 88, tinta, paso: 2, escala, foto }), 15, 8, 70, 88)
  return cv
}
