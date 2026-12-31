// Lo que alguien se pone en su perfil de X: el retrato, para la foto, y la cabecera. Se dibujan en el navegador, y la foto no sale de ahí
import { bandera, escudo, LISA, texto, TITULAR } from './dnia.js'
import { embajada, pais, sitio } from './embajadas.js'
import { GEO } from './geo.js'
import { grabado } from './grabado.js'
import { enRelieve } from './relieve.js'

const NOCHE = '#03160f', ORO = '#e2bd63', PAIS = 'República del Simcluster', MARCO = PAIS.toUpperCase()
const prepara = (cv, w, h) => { cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = NOCHE; x.fillRect(0, 0, w, h); return x }

// El retrato, de 800 por 800. X lo recorta en redondo, así que todo cae dentro del círculo. foto: la suya o, si no hay, una figura. grabada: a líneas, como en un billete, o tal cual
export function retrato(cv, { arroba, foto, grabada = true }) {
  const x = prepara(cv, 800, 800), c = 400, r = 300, lado = 2 * r
  x.save(); x.beginPath(); x.arc(c, c, r, 0, 7); x.clip(); x.fillStyle = '#f4fbf6'; x.fillRect(0, 0, 800, 800)
  if (foto && !grabada) { const e = lado / Math.min(foto.width, foto.height), w = foto.width * e, h = foto.height * e; x.drawImage(foto, c - w / 2, c - h / 2, w, h) }
  else x.drawImage(grabado(arroba, { w: lado, h: lado, paso: 11, escala: 1, foto }), c - r, c - r, lado, lado)
  x.restore(); x.strokeStyle = ORO; for (const [radio, ancho] of [[r + 2, 7], [388, 3]]) { x.lineWidth = ancho; x.beginPath(); x.arc(c, c, radio, 0, 7); x.stroke() }
  // El nombre del país, en arco. Cada letra ocupa lo suyo
  x.font = `400 50px ${LISA}`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const R = 346, pasos = [...MARCO].map(l => (x.measureText(l).width + 4) / R); let a = -Math.PI / 2 - pasos.reduce((s, p) => s + p, 0) / 2
  for (const [i, l] of [...MARCO].entries()) { a += pasos[i] / 2; x.save(); x.translate(c + R * Math.cos(a), c + R * Math.sin(a)); x.rotate(a + Math.PI / 2); x.fillText(l, 0, 0); x.restore(); a += pasos[i] / 2 }
  bandera(x, c - 96, 640, 192, 128)
}

// La cabecera, de 1500 por 500. X le pone encima la foto, abajo a la izquierda, y en el móvil recorta un poco por arriba y por abajo: ahí no va nada
export function cabecera(cv, { cargo, provincia, pais: e }) {
  const x = prepara(cv, 1500, 500), W = 1500, H = 500, cx = 1262, cy = 236, X0 = 480, donde = pais(e) ? `Embajada en ${embajada(e)}` : sitio(provincia), titulo = cargo ?? donde ?? PAIS
  const luz = x.createRadialGradient(cx, cy, 0, cx, cy, 900); for (const [q, c] of [[0, '#0b5a3c'], [.45, '#07402b'], [1, '#07402b00']]) luz.addColorStop(q, c); x.fillStyle = luz; x.fillRect(0, 0, W, H)
  x.strokeStyle = '#98c1a3'; x.lineWidth = 1; for (let i = 0; i < 62; i++) { x.globalAlpha = .05 + .13 * Math.sin(i / 61 * Math.PI); x.beginPath(); for (let X = 0; X <= W; X += 12) x[X ? 'lineTo' : 'moveTo'](X, i * 9 - 25 + 22 * Math.sin(X / 260 + i / 16) + 9 * Math.sin(X / 97 - i / 7)); x.stroke() } x.globalAlpha = 1
  if (GEO[provincia]) enRelieve(x, provincia, cx, cy, 320, 17); else escudo(x, 360, cx, cy, ORO, '#07402b')
  // Todo lo grande que quepa en dos líneas o, si es muy largo, en tres. Y el conjunto, centrado
  let s, l; for (const [caben, menor] of [[2, 48], [3, 34]]) { s = 62; do l = enLineas(x, titulo, 600, s -= 2); while (s > menor && (l.length > caben || l.some(t => x.measureText(t).width > 600))); if (l.length <= caben) break }
  const paso = s * 1.1, debajo = cargo && donde ? 48 : 0; let y = cy - (52 + 28 + l.length * paso + debajo) / 2
  bandera(x, X0, y, 78, 52); if (titulo !== PAIS) texto(x, PAIS, X0 + 96, y + 36, { f: LISA, p: 400, s: 28, c: '#fff' })
  y += 80 + s * .8; for (const t of l) { texto(x, t, X0, y, { f: TITULAR, p: 400, s, c: '#fff', max: 600 }); y += paso }
  if (debajo) texto(x, donde, X0, y - paso + 52, { s: 32, p: 400, c: '#fff', max: 600 })
}
const enLineas = (x, t, max, s) => { x.font = `400 ${s}px ${TITULAR}`; return t.split(' ').reduce((l, p) => { const con = `${l.at(-1)} ${p}`; return x.measureText(con).width <= max ? [...l.slice(0, -1), con] : [...l, p] }, ['']).map(t => t.trim()).filter(Boolean) }
