// El dibujo de la moneda y del billete. Qué lleva cada diseño lo explica disenos.js
import { delBillete, VALORES } from './disenos.js'
import { escudo } from './dnia.js'
import { grabado, semilla } from './grabado.js'

const TITULAR = '"Special Gothic Expanded One", "Arial Black", sans-serif', TEXTO = '"Special Gothic", "Helvetica Neue", sans-serif', MONO = '"Chivo Mono", ui-monospace, monospace', TAU = Math.PI * 2
export const fuentes = () => Promise.all([`40px ${TITULAR}`, `700 30px ${TEXTO}`, `500 30px ${MONO}`].map(f => document.fonts.load(f, 'aÑ0')))
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })

// ---------- La moneda: un relieve, y encima líneas paralelas que suben por él, como se grababan las medallas en los catálogos
const N = 400, MEDIO = 200 // el relieve se calcula en un cuadrado de este lado, con el centro en el medio
export const METALES = { oro: ['#ecc75c', '#6e4508'], plata: ['#dcded9', '#363c44'], cobre: ['#e0a07a', '#5f2612'] } // el fondo y la tinta
const redondo = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill() }
const gris = v => `rgb(${Math.round(v * 255)} ${Math.round(v * 255)} ${Math.round(v * 255)})`
const pinta = (x, v, d) => { x.fillStyle = gris(v); x.fill(new Path2D(d)) }
const raya = (x, v, g, d) => { x.strokeStyle = gris(v); x.lineWidth = g; x.stroke(new Path2D(d)) }

// Cada motivo se dibuja en grises: cuanto más claro, más sale de la moneda
export const DIBUJOS = {
  escudo(x) {
    x.save(); x.translate(MEDIO - 128, MEDIO - 130); x.scale(1.28, 1.28)
    raya(x, .8, 10, 'M50 40C32 40 40 64 40 80C40 93 34 99 22 101C34 103 40 109 40 122C40 138 32 162 50 162M150 40C168 40 160 64 160 80C160 93 166 99 178 101C166 103 160 109 160 122C160 138 168 162 150 162')
    pinta(x, .8, 'M68 50V32H79V40H91V26H109V40H121V32H132V50Z'); pinta(x, .75, 'M66 58H134V108C134 136 116 152 100 160C84 152 66 136 66 108Z')
    raya(x, .1, 4.5, 'M100 106L100 76M100 106L79 88M100 106L121 88M100 106L84 126M100 106L117 124M79 88L100 76L121 88M84 126L100 143L117 124')
    x.fillStyle = gris(1); for (const [a, b, r] of [[100, 106, 9], [100, 76, 6], [79, 88, 6], [121, 88, 6], [84, 126, 6], [117, 124, 6], [100, 143, 5]]) redondo(x, a, b, r)
    x.restore()
  },
  columnas(x) { // las de Hércules, que aquí son dos armarios de servidores
    for (const lado of [-1, 1]) {
      const X = MEDIO + lado * 62 - 27
      pinta(x, .75, `M${X} 112h54v176h-54Z`); pinta(x, 1, `M${X - 8} 98h70v14h-70ZM${X - 8} 288h70v14h-70Z`)
      for (let i = 0; i < 9; i++) { pinta(x, .3, `M${X + 6} ${119 + i * 18.4}h42v11h-42Z`); x.fillStyle = gris(1); redondo(x, X + 41, 124.5 + i * 18.4, 2.8) }
      raya(x, 1, 13, `M${X - 12} 150C${X + 6} 168 ${X + 46} 150 ${X + 66} 172M${X - 12} 232C${X + 6} 250 ${X + 46} 232 ${X + 66} 254`)
    }
    raya(x, .8, 8, 'M184 128C172 128 178 150 178 160C178 169 172 172 165 174M216 128C228 128 222 150 222 160C222 169 228 172 235 174'); pinta(x, 1, 'M196 134h8v14h14v8h-14v14h-8v-14h-14v-8h14Z')
  },
  botijo(x) {
    raya(x, .8, 17, 'M200 176C168 176 166 112 200 112C234 112 232 176 200 176')
    pinta(x, .75, 'M146 208L118 176L128 160L152 170L172 190Z'); pinta(x, 1, 'M108 178L122 152L134 158L120 184Z'); pinta(x, .75, 'M240 186L272 152L282 158L262 208Z')
    pinta(x, .8, 'M200 170C258 170 288 206 286 240C284 276 254 296 236 300L240 312H160L164 300C146 296 116 276 114 240C112 206 142 170 200 170Z')
    raya(x, .35, 5, 'M118 226C160 238 240 238 282 226M118 250C160 262 240 262 282 250')
  },
  jamon(x) {
    x.save(); x.translate(MEDIO, MEDIO); x.rotate(-.62)
    pinta(x, .7, 'M-104 6C-104 -46 -62 -66 -20 -60C24 -54 48 -30 82 -20L116 -18C126 -24 138 -18 138 -8C138 0 134 6 128 8C132 16 124 26 114 22L84 16C52 26 20 62 -30 62C-74 62 -104 46 -104 6Z')
    pinta(x, 1, 'M-96 4C-96 -36 -64 -50 -40 -46C-14 -42 -10 -12 -22 14C-34 40 -96 44 -96 4Z'); raya(x, .45, 4.5, 'M-82 10C-74 -18 -58 -30 -40 -30M-70 22C-60 -4 -46 -12 -30 -14M-54 28C-46 14 -38 8 -28 6'); x.fillStyle = gris(.5); redondo(x, -56, -2, 8)
    raya(x, .35, 5, 'M86 -20C80 -8 80 6 86 16'); x.restore()
  },
  cafe(x) {
    pinta(x, .75, 'M124 176H252C252 236 236 276 214 286H162C140 276 124 236 124 176Z'); raya(x, .75, 15, 'M250 194C292 190 292 246 238 246'); pinta(x, 1, 'M118 168H258V182H118Z')
    pinta(x, .9, 'M104 292H272C264 308 240 312 188 312C136 312 112 308 104 292Z'); for (const X of [158, 188, 218]) raya(x, .8, 9, `M${X} 154C${X - 16} 138 ${X + 16} 124 ${X} 106`)
  },
  gpu(x) {
    x.beginPath(); x.roundRect(90, 138, 220, 118, 12); x.fillStyle = gris(.62); x.fill(); pinta(x, .95, 'M76 122h12v160h-12ZM116 256h104v18h-104Z'); for (let i = 0; i < 7; i++) pinta(x, .15, `M${124 + i * 14} 259h5v15h-5Z`)
    for (const X of [146, 252]) {
      x.fillStyle = gris(.05); redondo(x, X, 197, 47); x.fillStyle = gris(1)
      for (let i = 0; i < 6; i++) { x.save(); x.translate(X, 197); x.rotate(i * TAU / 6); x.fill(new Path2D('M2 -8C18 -14 28 -28 24 -40C12 -46 -4 -44 -10 -34C-8 -24 -8 -14 2 -8Z')); x.restore() }
      redondo(x, X, 197, 12)
    }
  },
  prompt(x) {
    x.beginPath(); x.roundRect(92, 122, 216, 160, 16); x.fillStyle = gris(.55); x.fill(); x.beginPath(); x.roundRect(104, 152, 192, 118, 7); x.fillStyle = gris(.12); x.fill()
    x.fillStyle = gris(1); for (const X of [112, 128, 144]) redondo(x, X, 137, 5.5); x.lineJoin = x.lineCap = 'round'; raya(x, 1, 17, 'M132 180L168 210L132 240M186 244H238')
  },
  pato(x) {
    pinta(x, .75, 'M116 222C110 206 116 196 126 206C140 220 156 218 170 208C160 196 154 182 156 166C160 134 186 116 214 122C244 128 258 154 250 182C246 198 236 206 240 214C274 224 296 248 286 276C276 302 236 308 196 308C148 308 110 290 112 248C112 238 118 230 116 222Z')
    pinta(x, 1, 'M246 150C264 144 284 148 290 158C284 172 262 180 246 176Z'); pinta(x, 1, 'M176 236C206 226 244 236 252 256C238 284 194 288 172 268C162 256 164 242 176 236Z'); raya(x, .45, 5, 'M190 252C206 248 224 252 234 258M186 266C200 264 212 266 222 270'); x.fillStyle = gris(.1); redondo(x, 222, 152, 8)
  },
}

// La forma de la moneda: a qué distancia del centro queda el borde en cada dirección
const R = 188
export const BORDES = {
  redonda: () => R, agujero: () => R,
  flor: a => { const p = TAU / 7, d = ((a + Math.PI / 2) % p + p) % p - p / 2; return R - 11 * Math.exp(-((d / .085) ** 2)) },
  doce: a => { const p = TAU / 12, d = ((a % p) + p) % p - p / 2; return Math.min(R, R * .985 * Math.cos(p / 2) / Math.cos(d) * 1.012) },
}
const contorno = (forma, menos = 0) => { const c = new Path2D(); for (let i = 0; i < 720; i++) { const a = i / 720 * TAU, r = BORDES[forma](a) - menos; c[i ? 'lineTo' : 'moveTo'](MEDIO + r * Math.cos(a), MEDIO + r * Math.sin(a)) } c.closePath(); return c }

// Difumina en las dos direcciones. Sin esto las paredes del relieve serían verticales, y las líneas darían un salto
function difumina(h, r) {
  const o = new Float32Array(N * N), pasa = (de, a, dx, dy) => { for (let j = 0; j < N; j++) { let s = 0; const i0 = j * dy; for (let i = -r; i <= r; i++) s += de[i0 + Math.min(N - 1, Math.max(0, i)) * dx]; for (let i = 0; i < N; i++) { a[i0 + i * dx] = s / (2 * r + 1); s += de[i0 + Math.min(N - 1, i + r + 1) * dx] - de[i0 + Math.max(0, i - r) * dx] } } }
  for (let v = 0; v < 2; v++) { pasa(h, o, 1, N); pasa(o, h, N, 1) } return h
}
const alturas = dibuja => { const x = lienzo(N, N).getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); dibuja(x); const d = x.getImageData(0, 0, N, N).data, h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = d[i * 4] / 255; return h }

const numero = (x, n, s, max, Y) => { x.fillStyle = gris(.9); x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `${s}px ${TITULAR}`; while (x.measureText(n).width > max && --s); x.fillText(n, MEDIO, Y) }
// Las alturas de una cara. cruz: la del número. suelto: solo el motivo, para el billete. Se guardan las últimas, que calcularlas es lo que más cuesta
const hechos = new Map()
export function relieve({ motivo, forma, vale }, cruz, suelto) {
  const clave = `${motivo} ${forma} ${vale} ${cruz} ${suelto}`, ya = hechos.get(clave); if (ya) return ya
  const hueco = !suelto && forma === 'agujero'
  const dentro = alturas(x => {
    if (cruz) { numero(x, vale, hueco ? 84 : 176, hueco ? 150 : 236, hueco ? 268 : MEDIO + 6); if (hueco) { x.save(); x.translate(MEDIO, 122); x.scale(.5, .5); x.translate(-MEDIO, -MEDIO); DIBUJOS.escudo(x); x.restore() } }
    else if (hueco) { x.save(); x.translate(MEDIO, MEDIO - 80); x.scale(.58, .58); x.translate(-MEDIO, -MEDIO); DIBUJOS[motivo](x); x.restore(); numero(x, vale, 84, 150, 268) }
    else { x.save(); x.translate(MEDIO, MEDIO + 6); x.scale(.96, .96); x.translate(-MEDIO, -MEDIO); DIBUJOS[motivo](x); x.restore() }
  })
  const borde = alturas(x => { if (suelto) return; x.fillStyle = gris(.9); x.fill(contorno(forma)); x.fillStyle = '#000'; x.fill(contorno(forma, 12)); x.fillStyle = gris(.75); for (let i = 0; i < 84; i++) { const a = i / 84 * TAU, r = BORDES[forma](a) - 19; redondo(x, MEDIO + r * Math.cos(a), MEDIO + r * Math.sin(a), 3.4) } if (hueco) { x.fillStyle = gris(.9); redondo(x, MEDIO, MEDIO, 44) } })
  const cerca = difumina(dentro.slice(), 2), lejos = difumina(dentro.slice(), 9), b = difumina(borde, 1)
  const h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = Math.max(cerca[i] * .62 + lejos[i] * .5, b[i] * .7)
  if (hechos.size > 30) hechos.delete(hechos.keys().next().value); hechos.set(clave, h); return h
}

const enArco = (x, t, r, cuerpo, centro, abre, abajo) => { // letras que siguen el borde. abajo: por dentro, para leerse del derecho
  let s = cuerpo, l, ancho; do { x.font = `${s}px ${TITULAR}`; l = [...t].map(c => x.measureText(c).width + s * .06); ancho = l.reduce((a, b) => a + b, 0) / r } while (ancho > abre && (s -= .5) > 8)
  let a = centro + (abajo ? ancho : -ancho) / 2; x.textAlign = 'center'; x.textBaseline = 'middle'
  for (const [i, c] of [...t].entries()) { const m = l[i] / r / 2 * (abajo ? -1 : 1); a += m; x.save(); x.translate(MEDIO + r * Math.cos(a), MEDIO + r * Math.sin(a)); x.rotate(a + (abajo ? -1 : 1) * Math.PI / 2); x.fillText(c, 0, 0); x.restore(); a += m }
}

// Las líneas. Cada una se desplaza con la altura y engorda en la cara que queda en sombra. suelto: solo donde hay dibujo, sin fondo
function rayado(x, h, { paso, sube, tinta, suelto }) {
  x.fillStyle = tinta
  for (let y0 = -sube; y0 < N; y0 += paso) {
    const j = Math.min(N - 2, Math.max(1, Math.round(y0))) * N; let arr = [], aba = []
    const echa = () => { if (arr.length > 2) { x.beginPath(); for (let i = 0; i < arr.length; i += 2) x[i ? 'lineTo' : 'moveTo'](arr[i], arr[i + 1]); for (let i = aba.length - 2; i >= 0; i -= 2) x.lineTo(aba[i], aba[i + 1]); x.fill() } arr = []; aba = [] }
    for (let X = 6; X < N - 6; X += 1.6) {
      const i = j + (X | 0), v = h[i], gx = h[i + 1] - h[i - 1], gy = h[i + N] - h[i - N]; if (suelto && v < .03) { echa(); continue }
      const g = paso * Math.min(.86, Math.max(.05, .24 - .13 * v - (gy * 1.5 + gx * 1.2) * 2.4 + Math.hypot(gx, gy) * .7)), Y = y0 + v * sube; arr.push(X, Y - g / 2); aba.push(X, Y + g / 2)
    }
    echa()
  }
}
// El perfil de la moneda en el color de la sombra. Se ve de lado, al darle la vuelta
export function canto(cv, d) { const x = cv.getContext('2d'), e = cv.width / N; x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, N, N); if (d.forma === 'agujero') { const c = new Path2D(); c.addPath(contorno(d.forma)); c.arc(MEDIO, MEDIO, 32, 0, TAU); x.clip(c, 'evenodd') } x.fillStyle = METALES[d.metal === 'dos' ? 'oro' : d.metal][1]; x.fill(contorno(d.forma)) }
// d: el diseño. h: su relieve. cruz: la cara del número. nombre: cómo se llama la moneda. sola: sin letras
export function moneda(cv, d, { cruz = false, nombre = '', sola = false, h = relieve(d, cruz, sola) } = {}) {
  const S = cv.width, x = cv.getContext('2d'), e = S / N, dos = d.metal === 'dos', [base, tinta] = METALES[dos ? 'oro' : d.metal], borde = contorno(d.forma)
  x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, N, N); x.save()
  if (d.forma === 'agujero') { const c = new Path2D(); c.addPath(borde); c.arc(MEDIO, MEDIO, 32, 0, TAU); x.clip(c, 'evenodd') } else x.clip(borde)
  x.fillStyle = base; x.fillRect(0, 0, N, N); if (dos) { x.fillStyle = METALES.plata[0]; redondo(x, MEDIO, MEDIO, 126) }
  const paso = N / Math.max(sola ? 34 : 54, Math.min(132, S / 5)), traza = c => rayado(x, h, { paso, sube: 9, tinta: c })
  traza(tinta); if (dos) { x.save(); x.beginPath(); x.arc(MEDIO, MEDIO, 126, 0, TAU); x.clip(); x.fillStyle = METALES.plata[0]; x.fillRect(0, 0, N, N); traza(METALES.plata[1]); x.restore() }
  x.fillStyle = tinta; x.strokeStyle = tinta
  if (cruz && !sola) { enArco(x, 'REPÚBLICA DEL SIMCLUSTER', 141, 20, -Math.PI / 2, 3.9); enArco(x, (nombre || 'Sin nombre').toUpperCase(), 141, 20, Math.PI / 2, 1.9, true) }
  if (!cruz && !sola) { if (d.leyenda) enArco(x, d.leyenda.toUpperCase(), 141, 22, -Math.PI / 2, 4.1); enArco(x, '2027', 142, 20, Math.PI / 2, 1, true) }
  x.restore(); x.strokeStyle = tinta; x.lineWidth = 2.5; x.stroke(borde); if (d.forma === 'agujero') { x.beginPath(); x.arc(MEDIO, MEDIO, 32, 0, TAU); x.stroke() }
}

// La moneda calcada: un papel encima y un lápiz frotando. Las rayas del lápiz se salen, y donde hay relieve aprieta más
const LAPIZ = '#4b4a55'
export function calcada(cv, d, { h, cruz, nombre }) {
  const x = cv.getContext('2d'), e = cv.width / N, borde = contorno(d.forma); let n = 7; const azar = () => (n = Math.imul(n ^ n >>> 15, 2246822519) + 0x9e3779b9 >>> 0) / 2 ** 32
  x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, N, N); x.strokeStyle = LAPIZ; x.lineCap = 'round'
  x.save(); x.translate(MEDIO, MEDIO); x.rotate(-.62)
  for (let y = -190; y < 190; y += 3.4) { const medio = Math.sqrt(Math.max(0, 196 ** 2 - y ** 2)); x.globalAlpha = .13 + azar() * .15; x.lineWidth = 2.2 + azar() * 1.6; x.beginPath(); x.moveTo(-medio + azar() * 26 - 8, y); x.quadraticCurveTo(0, y + azar() * 5 - 2.5, medio - azar() * 26 + 8, y + azar() * 3); x.stroke() }
  x.restore()
  x.globalAlpha = .9; x.translate(MEDIO, MEDIO); x.scale(.86, .86); x.translate(-MEDIO, -MEDIO); x.save(); x.clip(borde); rayado(x, h, { paso: N / Math.min(96, cv.width / 6), sube: 9, tinta: LAPIZ }); x.fillStyle = LAPIZ
  if (cruz) { enArco(x, 'REPÚBLICA DEL SIMCLUSTER', 141, 20, -Math.PI / 2, 3.9); enArco(x, (nombre || 'Sin nombre').toUpperCase(), 141, 20, Math.PI / 2, 1.9, true) }
  x.restore(); x.lineWidth = 2; x.stroke(borde); x.globalAlpha = 1
}

// ---------- El billete: papel, una trama de fondo, las rosetas del torno, el retrato y el motivo de la moneda
export const TINTAS = { // la oscura, la clara y el papel
  verde: ['#0b5a3c', '#5f9a76', '#e9eedb'], azul: ['#1f3f7a', '#7a93bd', '#e6eaee'], rojo: ['#98192b', '#cf8078', '#f5e6da'], morado: ['#54306f', '#a284ba', '#ece4ec'], ocre: ['#7a4a0c', '#c79a4e', '#f4ead0'], negro: ['#26242e', '#8c8a90', '#eae8e0'],
}
const ANCHO = 1600, ALTO = 700, ROJO = '#b3182b'

// Una corona de la roseta: muchas hebras con la misma onda, cada una un poco girada. De r0 a r1; onda, cuántas veces suben y bajan; puntas y hondura, el borde
function corona(x, r0, r1, onda, puntas, hondura, giro = 0) {
  const m = (r0 + r1) / 2, g = (r1 - r0) / 2, n = Math.min(900, Math.max(240, onda * 14)), hebras = Math.min(18, Math.max(4, Math.round(2.1 * r1 / x.lineWidth / onda))) // cuanto más se teje, menos hebras: si no, se empasta
  for (let i = 0; i < hebras; i++) for (const s of [1, -1]) {
    const f = i / hebras * TAU; x.beginPath()
    for (let j = 0; j <= n; j++) { const a = j / n * TAU, r = m + g * ((1 - hondura) * Math.cos(onda * a * s + f) + hondura * Math.cos(puntas * a + giro)); x[j ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)) }
    x.stroke()
  }
}
// puntas, los pétalos; cruce, cuánto se teje; hondura, lo que entran los pétalos
function roseta(x, cx, cy, R, { puntas, cruce, hondura }, fina) {
  const h = hondura / 14; x.save(); x.translate(cx, cy); x.rotate(-Math.PI / 2)
  corona(x, R * .7, R, puntas * cruce + 1, puntas, h); corona(x, R * .46, R * .8, puntas * (cruce + 1), puntas, h, Math.PI); if (fina) corona(x, R * .34, R * .5, puntas * 2, puntas, h * .7)
  x.restore()
}
const letra = (x, t, X, Y, { f = TITULAR, p = 400, s, c, a = 'center', max = 1e4, base = 'alphabetic', halo, g = 10 }) => { x.textAlign = a; x.textBaseline = base; do x.font = `${p} ${s}px ${f}`; while (x.measureText(t).width > max && --s > 8); if (halo) { x.strokeStyle = halo; x.lineWidth = g; x.lineJoin = 'round'; x.strokeText(t, X, Y) } x.fillStyle = c; x.fillText(t, X, Y) }

// La cara de quien lo presenta, grabada con la tinta del billete. Se guardan las últimas, para no grabarla otra vez con cada cambio
const caras = new Map()
function cara(a, foto, w, h, tinta, paso) {
  const clave = `${a} ${!!foto} ${w} ${tinta}`; if (!caras.has(clave)) { if (caras.size > 40) caras.delete(caras.keys().next().value); caras.set(clave, grabado(a, { w, h, tinta, paso, escala: 1, foto })) }
  return caras.get(clave)
}
// Lo que llevan las dos caras: el papel, el fondo y el marco
function hoja(cv, d) {
  const x = cv.getContext('2d'), e = cv.width / ANCHO, [oscura, clara, papel] = TINTAS[d.tinta], fina = cv.width > 700
  x.setTransform(e, 0, 0, e, 0, 0); x.fillStyle = papel; x.fillRect(0, 0, ANCHO, ALTO)
  // El fondo: dos familias de ondas que se cruzan
  x.save(); x.beginPath(); x.rect(44, 44, ANCHO - 88, ALTO - 88); x.clip(); x.lineWidth = fina ? 1.1 : 1.8; x.strokeStyle = clara; x.globalAlpha = .6
  for (let k = 0; k < 2; k++) for (let y = 20; y < ALTO; y += fina ? 13 : 24) { x.beginPath(); for (let X = 30; X <= ANCHO - 30; X += 8) { const Y = y + 9 * Math.sin(X / 90 + (k ? 1 : -1) * y / 40) + 5 * Math.sin(X / 37 * (k ? 1 : -1)); x[X > 30 ? 'lineTo' : 'moveTo'](X, Y) } x.stroke() }
  x.restore()
  x.strokeStyle = oscura; x.lineWidth = 5; x.strokeRect(30, 30, ANCHO - 60, ALTO - 60); x.lineWidth = 1.5; x.strokeRect(42, 42, ANCHO - 84, ALTO - 84)
  return { x, e, fina, oscura, papel }
}
// Un motivo de los de la moneda, grabado con el centro en X, Y
const graba = (x, h, X, Y, s, fina, tinta) => { x.save(); x.translate(X, Y); x.scale(s, s); x.translate(-MEDIO, -MEDIO); rayado(x, h, { paso: fina ? 3.6 : 5.2, sube: 9, tinta, suelto: true }); x.restore() }
// a y foto: de quién es la cara
export function billete(cv, d, { nombre = '', a = '', foto = null } = {}) {
  const { x, e, fina, oscura, papel } = hoja(cv, d), cx = 800, cy = 352, numero = semilla(`${nombre} ${a} ${d.billete}`).toString(16).toUpperCase().padStart(8, '0')
  // Las rosetas: la grande, con el valor, y dos en las esquinas
  x.lineWidth = fina ? 1.2 : 1.7; roseta(x, cx, cy, 224, d, fina); x.lineWidth = fina ? 1 : 1.5; for (const [X, Y] of [[1452, 148], [148, 552]]) roseta(x, X, Y, 94, d)
  x.fillStyle = papel; x.globalAlpha = .82; x.beginPath(); x.arc(cx, cy, 96, 0, TAU); x.fill(); x.globalAlpha = 1
  letra(x, String(d.billete), cx, cy + 5, { s: 164, max: 350, base: 'middle', c: oscura, halo: papel, g: 18 })
  for (const [X, Y] of [[1452, 151], [148, 555]]) letra(x, String(d.billete), X, Y, { s: 70, max: 132, base: 'middle', c: oscura, halo: papel, g: 12 })
  // El retrato, en un óvalo
  const ox = 376, oy = 352, rx = 166, ry = 240, ovalo = m => { x.beginPath(); x.ellipse(ox, oy, rx + m, ry + m, 0, 0, TAU) }
  x.fillStyle = papel; ovalo(18); x.fill(); x.save(); ovalo(0); x.clip(); x.drawImage(cara(a, foto, Math.round(2 * rx * e), Math.round(2 * ry * e), oscura, Math.max(2.6, 5 * e)), ox - rx, oy - ry, 2 * rx, 2 * ry); x.restore()
  x.strokeStyle = oscura; x.lineWidth = 6; ovalo(5); x.stroke(); x.lineWidth = 1.5; ovalo(14); x.stroke()
  escudo(x, 172, 134, 188, oscura, papel)
  // El motivo de la moneda, grabado a la derecha
  graba(x, relieve(d, false, true), 1236, 396, 1.5, fina, oscura)
  letra(x, 'República del Simcluster', cx, 102, { s: 44, max: 620, c: oscura, halo: papel })
  letra(x, nombre || 'Moneda sin nombre', cx, 614, { s: 40, max: 460, c: oscura, halo: papel }); if (d.leyenda) letra(x, d.leyenda, cx, 650, { f: TEXTO, p: 700, s: 27, max: 520, c: oscura, halo: papel, g: 8 })
  letra(x, numero, 1548, 646, { f: MONO, p: 500, s: 30, c: ROJO, a: 'right', halo: papel, g: 8 }); letra(x, numero, 60, 82, { f: MONO, p: 500, s: 30, c: ROJO, a: 'left', halo: papel, g: 8 })
}
// El reverso: el dibujo en un medallón, con el valor a un lado y el escudo al otro
export function reverso(cv, d, { nombre = '' } = {}) {
  const { x, fina, oscura, papel } = hoja(cv, d), cx = 800, cy = 350, izq = 282, der = ANCHO - izq
  x.lineWidth = fina ? 1.2 : 1.7; x.save(); x.translate(cx, cy); x.rotate(-Math.PI / 2); corona(x, 216, 286, d.puntas * d.cruce * 2 + 1, d.puntas, d.hondura / 14); x.restore()
  x.fillStyle = papel; x.beginPath(); x.arc(cx, cy, 214, 0, TAU); x.fill(); x.strokeStyle = oscura; x.lineWidth = 1.5; x.stroke()
  graba(x, relieve({ ...d, motivo: d.reverso }, false, true), cx, cy, 1.36, fina, oscura)
  x.lineWidth = fina ? 1.1 : 1.6; roseta(x, izq, 300, 190, d, fina); x.fillStyle = papel; x.globalAlpha = .82; x.beginPath(); x.arc(izq, 300, 82, 0, TAU); x.fill(); x.globalAlpha = 1
  letra(x, String(d.billete), izq, 304, { s: 136, max: 300, base: 'middle', c: oscura, halo: papel, g: 16 })
  escudo(x, 400, der, 296, oscura, papel)
  letra(x, nombre || 'Moneda sin nombre', izq, 594, { s: 44, max: 400, c: oscura, halo: papel }); letra(x, 'República del Simcluster', der, 594, { s: 44, max: 400, c: oscura, halo: papel })
}

const PAPEL = '#faf7ec' // el fondo de las imágenes
// Un lienzo que no se va a ver, solo a leer. Sin decirlo se dibuja en la tarjeta gráfica, que con tantas líneas se atasca
const paraLeer = (w, h) => { const cv = lienzo(w, h); cv.getContext('2d', { willReadFrequently: true }); return cv }
// Los ocho billetes en una imagen, en dos columnas. cara: la que se dibuja, billete o reverso
export async function serie(cara, d, de) {
  const w = 779, h = 341, m = 14, cv = paraLeer(2 * w + 3 * m, 4 * h + 5 * m), x = cv.getContext('2d'); x.fillStyle = PAPEL; x.fillRect(0, 0, cv.width, cv.height)
  for (const [i, v] of VALORES.entries()) { const b = paraLeer(w, h); cara(b, delBillete(d, v), de); x.drawImage(b, m + i % 2 * (w + m), m + (i >> 1) * (h + m)); await new Promise(r => setTimeout(r)) } // uno a uno, para no parar la página
  return cv
}
// Las imágenes de un diseño, para presentarlas: los anversos, las dos caras de la moneda, juntas, y los reversos
export async function estampa(d, { nombre, a, foto }) {
  await fuentes(); const dos = paraLeer(1600, 800), x = dos.getContext('2d'); x.fillStyle = PAPEL; x.fillRect(0, 0, 1600, 800)
  for (const cruz of [false, true]) { const m = paraLeer(700, 700); moneda(m, d, { nombre, cruz }); x.drawImage(m, cruz ? 830 : 70, 50) }
  return [await serie(billete, d, { nombre, a, foto }), dos, await serie(reverso, d, { nombre })]
}
