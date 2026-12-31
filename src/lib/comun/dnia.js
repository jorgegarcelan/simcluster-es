// El dibujo del DNIA.
import { grabado, semilla } from './grabado.js'
import { FUERA, pais, sitio } from './embajadas.js'

const C = { tinta: '#17141f', gris: '#6b6577', papel: '#ffffff', rojo: '#cf2232', hoja: '#1a8f5a', bosque: '#0b5a3c', hondo: '#062b1e', menta: '#e3f3ea', amarillo: '#ffc62e', boli: '#1b3f8f' }
const MONO = '"Chivo Mono", ui-monospace, monospace'
export const FIRMA = '"Nothing You Could Do", cursive', VERSAL = '"Buril Versal", "Arial Black", sans-serif', TITULAR = '"Buril Raya", "Arial Black", sans-serif', LISA = '"Buril Lisa", "Arial Black", sans-serif', TEXTO = '"Special Gothic", "Helvetica Neue", sans-serif'
export const fuentes = () => Promise.all([`40px ${TITULAR}`, `40px ${LISA}`, `700 30px ${TEXTO}`, `600 30px ${TEXTO}`, `400 30px ${TEXTO}`, `500 30px ${MONO}`, `40px ${FIRMA}`].map(f => document.fonts.load(f, 'aÑ<@')))
const ESCUDO = {
  llaves: 'M50 40C32 40 40 64 40 80C40 93 34 99 22 101C34 103 40 109 40 122C40 138 32 162 50 162M150 40C168 40 160 64 160 80C160 93 166 99 178 101C166 103 160 109 160 122C160 138 168 162 150 162',
  campo: 'M66 58H134V108C134 136 116 152 100 160C84 152 66 136 66 108Z',
  corona: 'M68 50V32H79V40H91V26H109V40H121V32H132V50Z',
  enlaces: 'M100 106L100 76M100 106L79 88M100 106L121 88M100 106L84 126M100 106L117 124M79 88L100 76L121 88M84 126L100 143L117 124',
  nodos: [[100, 106, 9], [100, 76, 5.5], [79, 88, 5.5], [121, 88, 5.5], [84, 126, 5.5], [117, 124, 5.5], [100, 143, 4.5]],
}
export function escudo(x, lado, cx, cy, tinta, fondo) {
  x.save(); x.translate(cx - lado / 2, cy - lado / 2); x.scale(lado / 200, lado / 200)
  x.strokeStyle = x.fillStyle = tinta; x.lineJoin = x.lineCap = 'round'
  x.lineWidth = 9; x.stroke(new Path2D(ESCUDO.llaves)); x.fill(new Path2D(ESCUDO.corona)); x.fill(new Path2D(ESCUDO.campo))
  x.strokeStyle = x.fillStyle = fondo; x.lineWidth = 3; x.stroke(new Path2D(ESCUDO.enlaces))
  for (const [a, b, r] of ESCUDO.nodos) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
  x.restore()
}
export function bandera(x, X, Y, w, h) {
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip()
  x.fillStyle = C.rojo; x.fillRect(X, Y, w, h / 2); x.fillStyle = C.hoja; x.fillRect(X, Y + h / 2, w, h / 2)
  x.fillStyle = '#fff'; const g = h * .07, l = h * .2, cx = X + h * .27
  x.fillRect(cx - l / 2, Y + h * .25 - g / 2, l, g); x.fillRect(cx - l / 2, Y + h * .75 - g / 2, l, g); x.fillRect(cx - g / 2, Y + h * .75 - l / 2, g, l)
  escudo(x, h * .78, X + w * .6, Y + h / 2, '#fff', C.tinta); x.restore()
}
export function texto(x, t, X, Y, { f = TEXTO, p = 700, s = 30, c = C.tinta, max, a = 'left', min = 12 } = {}) {
  x.textAlign = a; x.textBaseline = 'alphabetic'; x.fillStyle = c
  do x.font = `${p} ${s}px ${f}`; while (max && x.measureText(t).width > max && --s > min)
  if (max && x.measureText(t).width > max) { while (t.length > 1 && x.measureText(t + '…').width > max) t = t.slice(0, -1); t += '…' }
  x.fillText(t, X, Y); return s
}
export function lineas(x, t, max, letra = `600 48px ${TEXTO}`) { // una si cabe; si no, dos de largo parecido
  x.font = letra; const l = t.split(' '), ancho = (a, b) => x.measureText(l.slice(a, b).join(' ')).width; if (l.length < 2 || ancho(0) <= max) return [t]
  const n = l.map((_, i) => i).slice(1).sort((a, b) => Math.max(ancho(0, a), ancho(a)) - Math.max(ancho(0, b), ancho(b)))[0]
  return [l.slice(0, n).join(' '), l.slice(n).join(' ')]
}
function roseta(x, cx, cy, R, k, d, color, ancho = 1) {
  x.strokeStyle = color; x.lineWidth = ancho; x.beginPath()
  for (let i = 0; i <= 2400; i++) { const t = i / 2400 * Math.PI * 2 * 7, r = R * (.72 + d * Math.cos(k * t / 7)); x[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(t), cy + r * Math.sin(t)) }
  x.stroke()
}
const prepara = (cv, w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); return x }
function cubre(x, f, X, Y, w, h, foco = .4) { const e = Math.max(w / f.width, h / f.height), sw = w / e, sh = h / e; x.imageSmoothingQuality = 'high'; x.drawImage(f, (f.width - sw) / 2, (f.height - sh) * foco, sw, sh, X, Y, w, h) }
// Los bustos solo cambian en el pelo y la ropa: quince en total, cada uno se graba una vez
const bustos = new Map()
const busto = a => { const n = semilla(a.toLowerCase()), k = `${n % 5} ${(n >>> 5) % 3}`; if (!bustos.has(k)) bustos.set(k, grabado(a, { w: 348, h: 451, fondo: '#fff', paso: 7.5 })); return bustos.get(k) }

// Nueve cifras, una más que un DNI de verdad para que no sea el de nadie, y la letra que le toca con la regla del DNI: el resto de dividir entre 23
export const numeroDnia = n => String(n).padStart(9, '0') + 'TRWAGMYFPDXBNJZSQVHLCKE'[n % 23]

export function dnia(cv, d) {
  const x = prepara(cv, 1600, 1000), W = 1600, H = 1000, arroba = d.arroba || 'tu_arroba', foto = d.foto ?? busto(arroba)
  x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 56); x.clip(); x.fillStyle = '#f4fbf6'; x.fillRect(0, 0, W, H)
  roseta(x, 1130, 560, 430, 29, .28, '#1a8f5a40', 1.2); roseta(x, 1130, 560, 250, 17, .3, '#cf223238', 1.2); roseta(x, 250, 520, 380, 37, .2, '#1a8f5a33', 1.2)
  // Cabecera: la línea roja del diff
  x.fillStyle = C.rojo; x.fillRect(0, 0, W, 188); bandera(x, 64, 36, 174, 116); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.strokeRect(64, 36, 174, 116)
  texto(x, 'República del Simcluster', 272, 92, { f: LISA, p: 400, s: 50, c: '#fff' }); texto(x, 'Documento Nacional de Identidad Artificial', 274, 138, { p: 400, s: 32, c: '#fff' }); texto(x, 'DNIA', W - 60, 136, { f: TITULAR, p: 400, s: 112, c: '#fff', a: 'right' })
  x.font = `500 9.2px ${MONO}`; x.fillStyle = C.rojo; x.textAlign = 'left'; x.save(); x.beginPath(); x.rect(64, 200, W - 128, 14); x.clip(); x.fillText('PLUSULTRATHINK'.repeat(24), 64, 211); x.restore()

  const fx = 64, fy = 238, fw = 348, fh = 451
  cubre(x, foto, fx, fy, fw, fh)
  const campo = (t, v, X, Y, max) => { texto(x, t, X, Y, { p: 400, s: 30, c: '#3d6f58' }); texto(x, v, X, Y + 50, { p: 600, s: 48, max }) }
  texto(x, '@' + arroba, 456, 322, { f: TITULAR, p: 400, s: 88, max: 1070, min: 30 })
  const a = 460, b = 1020, m = 520, mb = 516
  const numero = numeroDnia(d.numero ?? 0); campo('Número de DNIA', numero, a, 408, m); campo('Válido hasta', 'Que se caiga producción', b, 408, mb)
  const [uno, dos] = lineas(x, d.cargo || 'Pendiente de tus tuits', 1070) // un cargo largo baja a otra línea, y el resto con él
  campo('Cargo', uno, a, 524, 1070); if (dos) texto(x, dos, a, 626, { p: 600, s: 48, max: 1070 })
  campo(pais(d.pais) ? 'Embajada' : 'Provincia', sitio(d.provincia, d.pais) ?? sitio(FUERA), a, dos ? 692 : 640, 580)
  texto(x, 'LGTM', fx + fw / 2, 764, { f: FIRMA, p: 400, s: 56, max: fw, a: 'center', c: C.boli })

  // Pie: la línea verde, con la zona de lectura mecánica en dos líneas de 40 caracteres a paso fijo
  const mrz = s => s.normalize('NFD').replace(/[^\w ]/g, '').toUpperCase().replace(/[ _]/g, '<').padEnd(40, '<').slice(0, 40)
  x.fillStyle = C.hoja; x.fillRect(0, 822, W, 178); x.font = `500 38px ${MONO}`; x.fillStyle = '#fff'; x.textAlign = 'center'
  for (const [i, s] of [mrz(`IDSCES${numero} ${arroba}`), mrz('SIMCLUSTER ES PLUS ULTRATHINK')].entries())
    [...s].forEach((c, j) => x.fillText(c, 84 + j * (W - 168) / 39, 896 + i * 56))
  x.restore()
}
// El tampón va aparte para poder estamparlo. e: el tamaño, que baja hasta 1 al caer
export function tampon(x, fecha, e = 1, sellado = false) {
  x.save(); x.translate(1266, 712); x.rotate(-.12); x.scale(e, e); x.globalAlpha = .88 / e; x.strokeStyle = C.hoja; x.lineWidth = 8; x.strokeRect(-190, -64, 380, 124); x.lineWidth = 2.5; x.strokeRect(-178, -52, 356, 100)
  texto(x, sellado ? 'SELLADO' : 'EN LISTA', 0, 6, { f: LISA, p: 400, s: 46, c: C.hoja, a: 'center' }); texto(x, new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Madrid' }).format(fecha).toUpperCase(), 0, 38, { s: 25, c: C.hoja, a: 'center' }); x.restore()
}
