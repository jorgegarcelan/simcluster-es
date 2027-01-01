// Lo que alguien se pone en su perfil de X: el retrato, para la foto, y la cabecera. Se dibujan en el navegador, y la foto no sale de ahí
import { bandera, escudo, LISA, renglones, texto, TITULAR } from './dnia.js'
import { embajada, pais, sitio } from './embajadas.js'
import { GEO } from './geo.js'
import { grabado } from './grabado.js'
import { enRelieve, noche } from './relieve.js'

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
  noche(x, W, H, cx, cy)
  if (GEO[provincia]) enRelieve(x, provincia, cx, cy, 320, 17); else escudo(x, 360, cx, cy, ORO, '#07402b')
  // Todo lo grande que quepa en dos líneas o, si es muy largo, en tres. Y el conjunto, centrado
  let s, l; for (const [caben, menor] of [[2, 48], [3, 34]]) { s = 62; do l = renglones(x, titulo, 600, `400 ${s -= 2}px ${TITULAR}`); while (s > menor && (l.length > caben || l.some(t => x.measureText(t).width > 600))); if (l.length <= caben) break }
  const paso = s * 1.1, debajo = cargo && donde ? 48 : 0; let y = cy - (52 + 28 + l.length * paso + debajo) / 2
  bandera(x, X0, y, 78, 52); if (titulo !== PAIS) texto(x, PAIS, X0 + 96, y + 36, { f: LISA, p: 400, s: 28, c: '#fff' })
  y += 80 + s * .8; for (const t of l) { texto(x, t, X0, y, { f: TITULAR, p: 400, s, c: '#fff', max: 600 }); y += paso }
  if (debajo) texto(x, donde, X0, y - paso + 52, { s: 32, p: 400, c: '#fff', max: 600 })
}
