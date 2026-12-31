import { ANCHO, doraEscudo, letra, quita } from '../diseno/piel.js'

// Lo que va en oro en la tapa de la Constitución

const TAU = Math.PI * 2

// ---------- Los hierros, que son los sellos con los que se dora. Todos salen del origen y miran hacia la derecha
const en = (x, a, b, giro, f) => { x.save(); x.translate(a, b); x.rotate(giro); f(); x.restore() }
function hoja(x, giro, l, a) { // con su nervio y sus venas sin dorar
  en(x, 0, 0, giro, () => {
    x.beginPath(); x.moveTo(l * .06, 0); x.bezierCurveTo(l * .22, -a, l * .66, -a * .92, l, 0); x.bezierCurveTo(l * .66, a * .92, l * .22, a, l * .06, 0); x.fill()
    quita(x, () => { x.lineWidth = Math.max(1.5, a * .13); x.beginPath(); x.moveTo(l * .1, 0); x.lineTo(l * .84, 0); for (const k of [.34, .5, .66]) for (const s of [-1, 1]) { x.moveTo(l * k, 0); x.lineTo(l * (k + .13), s * a * .5) } x.stroke() })
  })
}
const punto = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill() }
function voluta(x, r, s, grueso) { // una espiral que nace en el origen, con su hojita en el lomo. s: hacia qué lado se enrosca
  let a = 0, b = 0, ang = s * -.75; const n = 60; x.lineCap = 'round'
  for (let i = 0; i < n; i++) { const q = i / n, paso = r * .105 * (1 - q * .86); x.lineWidth = grueso * (1 - q * .4); x.beginPath(); x.moveTo(a, b); ang += s * (.055 + q * .2); a += Math.cos(ang) * paso; b += Math.sin(ang) * paso; x.lineTo(a, b); x.stroke(); if (i === 17) en(x, a, b, ang - s * .9, () => hoja(x, 0, r * .5, r * .1)) }
  punto(x, a, b, grueso * 1.5)
}
function palmeta(x, l, abre = 1.25, hojas = 7) {
  for (let i = 0; i < hojas; i++) { const q = i / (hojas - 1) * 2 - 1; hoja(x, q * abre, l * (1 - .4 * q * q), l * .125) }
  punto(x, l * .05, 0, l * .08); punto(x, l * 1.1, 0, l * .04); for (const s of [-1, 1]) { const g = s * abre * .335; punto(x, Math.cos(g) * l * 1.03, Math.sin(g) * l * 1.03, l * .03) }
}
const signo = (x, r, mas) => { x.lineWidth = r * .5; x.lineCap = 'butt'; x.beginPath(); x.moveTo(-r, 0); x.lineTo(r, 0); if (mas) { x.moveTo(0, -r); x.lineTo(0, r) } x.stroke() }

// La esquina: un ramo que sale en diagonal y se va aplastando por los lados
function esquina(x, l) {
  for (const s of [-1, 1]) {
    en(x, l * .34, s * l * .3, s * .2, () => voluta(x, l * .4, s, l * .03)); en(x, l * .16, s * l * .14, s * .785, () => palmeta(x, l * .62, .5, 5))
    en(x, l * .5, s * l * .56, s * .5, () => palmeta(x, l * .32, 1.1, 5)); en(x, l * .62, s * l * .74, s * .3, () => voluta(x, l * .22, -s, l * .024))
    en(x, l * .82, s * l * .2, s * .12, () => hoja(x, 0, l * .3, l * .045))
  }
  palmeta(x, l * .84, .5, 5); en(x, l * .6, 0, 0, () => palmeta(x, l * .52, 1.05, 7))
}

// Un lado entre dos esquinas: palmetas hombro con hombro, más grandes cuanto más cerca de la esquina. Las unen dos volutas, y entre ellas va un más o un menos
function lado(x, largo, l, giro) {
  const n = Math.max(3, Math.round(largo / (l * 1.3)) | 1), paso = largo / n
  for (let i = 0; i < n; i++) {
    const q = Math.abs((i + .5) / n * 2 - 1), alto = l * (.94 + .42 * q ** 2); en(x, 0, paso * (i + .5), 0, () => { palmeta(x, alto, 1.12, 7); for (const s of [-1, 1]) en(x, l * .02, s * l * .1, s * 1.45, () => voluta(x, l * .3, -s, l * .05)) })
  }
  for (let i = 0; i <= n; i++) { const q = Math.abs(i / n * 2 - 1); en(x, l * (.66 + .3 * q ** 2), paso * i, -giro, () => signo(x, l * .1, i % 2)); en(x, l * .02, paso * i, 0, () => hoja(x, 0, l * (.42 + .26 * q ** 2), l * .1)) }
}

export function hierros(x, alto) {
  const izq = 92, der = ANCHO - 26, arriba = 26, abajo = alto - 26, w = der - izq, h = abajo - arriba; x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = 'round'
  const marco = (m, g) => { x.lineWidth = g; x.strokeRect(izq + m, arriba + m, w - 2 * m, h - 2 * m) }; marco(0, 5); marco(11, 1.8); marco(31, 1.8)
  x.save(); x.lineWidth = 10; x.setLineDash([3.2, 5]); x.strokeRect(izq + 21, arriba + 21, w - 42, h - 42); x.restore()
  x.save(); x.beginPath(); x.rect(izq + 35, arriba + 35, w - 70, h - 70); x.clip()
  const m = 37, c = 186, l = 62
  for (const [a, b, giro] of [[izq + m, arriba + m, Math.PI / 4], [der - m, arriba + m, Math.PI * 3 / 4], [der - m, abajo - m, Math.PI * 5 / 4], [izq + m, abajo - m, Math.PI * 7 / 4]]) en(x, a, b, giro, () => esquina(x, 176))
  en(x, izq + m, arriba + m + c, 0, () => lado(x, h - 2 * m - 2 * c, l, 0)); en(x, der - m, abajo - m - c, Math.PI, () => lado(x, h - 2 * m - 2 * c, l, Math.PI))
  en(x, der - m - c, arriba + m, Math.PI / 2, () => lado(x, w - 2 * m - 2 * c, l, Math.PI / 2)); en(x, izq + m + c, abajo - m, -Math.PI / 2, () => lado(x, w - 2 * m - 2 * c, l, -Math.PI / 2))
  x.restore()

  const cx = (izq + der) / 2; x.textAlign = 'center'; x.textBaseline = 'alphabetic'
  x.font = `128px ${letra('--letra-gotica')}`; x.fillText('Constitución', cx, alto * .345)
  doraEscudo(x, cx, alto * .5, 1.65)
  x.font = `38px ${letra('--letra-libro')}`; x.fillText('de la República', cx, alto * .672); x.fillText('del Simcluster', cx, alto * .672 + 50)
}
