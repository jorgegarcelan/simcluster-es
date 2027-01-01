// El dibujo de una postal, por delante y por detrás. Es el mismo en la página, en el buzón y en la imagen que enseña X. Mide 860 por 580, y quien la pide le pone la escala y la sombra
import { bandera, escudo, FIRMA, lineas, LISA, renglones, TEXTO, texto, VERSAL } from './dnia.js'
import { sitio } from './embajadas.js'
import { GEO } from './geo.js'
import { MENSAJES } from './postales.js'
import { PROVINCIAS } from './provincias.js'
import { enRelieve, noche } from './relieve.js'

export const ANCHO = 860, ALTO = 580
const BOLI = '#1b2f6e', ORO = '#e2bd63', ROJO = '#8a0f1d', M = 22
const cartulina = x => { const g = x.createLinearGradient(0, 0, ANCHO, ALTO); for (const [q, c] of [[0, '#ffffff'], [.45, '#fbf9f3'], [1, '#d8d1c3']]) g.addColorStop(q, c); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, ANCHO, ALTO, 4); x.fill() }

// Por delante: desde dónde se manda, con la forma de la provincia o, si es una embajada, el escudo. p y e: la provincia y el país
export function anverso(x, { p, e }) {
  const w = ANCHO - 2 * M, h = ALTO - 2 * M, nombre = sitio(p, e), dice = e ? 'Embajada de la República' : PROVINCIAS[p][2]
  cartulina(x); x.save(); x.beginPath(); x.rect(M, M, w, h); x.clip(); x.translate(M, M); noche(x, w, h, 590, 220)
  // El nombre, todo lo grande que quepa: una palabra por renglón, y las cortas con la de al lado
  const l = nombre.split(' ').reduce((l, t) => l.length && (t.length < 4 || l.at(-1).length < 3) ? [...l.slice(0, -1), `${l.at(-1)} ${t}`] : [...l, t], []), tope = Math.min(118, 330 / l.length), cabe = (t, ancho) => { x.font = `400 ${tope}px ${VERSAL}`; return Math.min(tope, Math.floor(tope * ancho / x.measureText(t).width)) }
  // Si es una sola palabra y larga, va de lado a lado, y la forma se queda debajo
  const largo = l.length === 1 && cabe(l[0], 372) < 80, [cy, lado] = largo ? [360, 272] : [250, 356]
  if (GEO[p]) enRelieve(x, p, 594, cy, lado, 17); else escudo(x, lado * 1.04, 594, cy, ORO, '#07402b')
  texto(x, 'Recuerdos de', 40, 82, { f: LISA, p: 400, s: 34, c: '#fff' }); let y = 82
  for (const t of l) { const s = cabe(t, largo ? w - 78 : 372); y += s * .98; texto(x, t, 38, y, { f: VERSAL, p: 400, s, c: '#fff' }) }
  for (const [i, t] of renglones(x, dice, largo ? 380 : 440, `400 27px ${TEXTO}`).toReversed().entries()) texto(x, t, 40, 494 - i * 34, { s: 27, c: '#fff', p: 400 })
  x.restore()
}

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' }), ano = new Intl.DateTimeFormat('es', { year: 'numeric', timeZone: 'Europe/Madrid' })
// Por detrás: lo que dice, la firma, a quién va y el sello matado. de y para: las arrobas. donde: [provincia, país] de quien la recibe, si se sabe. m: el mensaje. t: cuándo; sin t, está sin matar. Sin para, el renglón va a lápiz
export function reverso(x, { p, e, de, para, donde, m, t }) {
  const boli = { f: FIRMA, p: 400, c: BOLI }, medio = ANCHO / 2 + 16
  cartulina(x); x.fillStyle = '#17141f55'; x.fillRect(medio, 50, 2, ALTO - 100)
  for (const [i, l] of renglones(x, MENSAJES[m], medio - 44 - 28, `400 38px ${FIRMA}`).entries()) texto(x, l, 44, 114 + i * 54, { ...boli, s: 38 })
  texto(x, de, 44, 458, { ...boli, s: 46, max: medio - 72 }); bandera(x, 44, 500, 54, 36); texto(x, 'Correo de la República', 114, 526, { s: 23, p: 400 })
  timbre(x, ANCHO - 194, 40, sitio(p, e)); if (t) mata(x, ANCHO - 234, 136, new Date(t))
  for (const [i, l] of [`@${para ?? 'quien_sea'}`, donde ? sitio(...donde) : 'Donde esté'].entries()) { texto(x, l, medio + 48, 364 + i * 66, { ...boli, s: 40, max: 320, ...(!para && !i && { c: '#6b6577' }) }); x.fillStyle = '#17141f66'; x.fillRect(medio + 44, 380 + i * 66, 326, 2) }
}

// El sello: dentado, a una tinta, con el escudo y de dónde es. No lleva cara, que es de quien ha hecho el país
function timbre(x, X, Y, donde) {
  const w = 150, h = 186, m = 11, cx = X + w / 2
  x.save(); x.shadowColor = '#00000040'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.fillStyle = '#fffefb'; x.beginPath(); x.rect(X, Y, w, h)
  for (const [largo, alto, de] of [[w, h, (a, b) => [X + a, Y + b]], [h, w, (a, b) => [X + b, Y + a]]]) { const n = Math.round(largo / 11.6); for (let i = 0; i <= n; i++) for (const b of [0, alto]) { const [u, v] = de(i * largo / n, b); x.moveTo(u + 3.6, v); x.arc(u, v, 3.6, 0, 7) } }
  x.fill('evenodd'); x.restore()
  x.save(); x.beginPath(); x.rect(X + m, Y + m, w - 2 * m, h - 2 * m); x.clip(); x.fillStyle = ROJO; x.fillRect(X, Y, w, h)
  // El fondo grabado: aros que salen del escudo
  x.strokeStyle = '#fffefb'; x.lineWidth = .8; x.globalAlpha = .42; for (let r = 44; r < 130; r += 4) { x.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 90 * Math.PI, R = r + 2.4 * Math.sin(a * 16 + r / 6); x[i ? 'lineTo' : 'moveTo'](cx + R * Math.cos(a), Y + 86 + R * Math.sin(a)) } x.stroke() } x.globalAlpha = 1
  x.fillStyle = ROJO; x.beginPath(); x.arc(cx, Y + 86, 46, 0, 7); x.fill(); x.fillRect(X, Y + h - 46, w, 40); escudo(x, 82, cx, Y + 86, '#fffefb', ROJO); x.restore()
  x.strokeStyle = '#fffefb'; x.lineWidth = 1.2; x.strokeRect(X + m + 4, Y + m + 4, w - 2 * m - 8, h - 2 * m - 8)
  // El nombre, en los renglones que haga falta, subiendo desde abajo
  const una = lineas(x, donde, w - 38, `400 15px ${LISA}`).length === 1, l = una ? [donde] : renglones(x, donde, w - 38, `400 12px ${LISA}`)
  for (const [i, t] of l.entries()) texto(x, t, cx, Y + h - 24 + (i - (l.length - 1) / 2) * 13, { f: LISA, p: 400, s: una ? 18 : 12, c: '#fffefb', a: 'center', max: w - 38, min: 9 })
}
// El matasellos: el aro con la fecha y las ondas, que cruzan el sello
function mata(x, X, Y, t) {
  x.save(); x.globalAlpha = .82; x.strokeStyle = BOLI; x.lineWidth = 3; for (const r of [62, 45]) { x.beginPath(); x.arc(X, Y, r, 0, 7); x.stroke() }
  for (let i = 0; i < 5; i++) { x.beginPath(); for (let u = 0; u < 128; u += 4) x[u ? 'lineTo' : 'moveTo'](X + 66 + u, Y - 28 + i * 14 + 4 * Math.sin(u / 11)); x.stroke() }
  const pon = (l, y, s) => texto(x, l, X, y, { f: LISA, p: 400, s, c: BOLI, a: 'center', max: 76 }); pon(dia.format(t).replace('.', ''), Y - 2, 20); pon(ano.format(t), Y + 20, 18); x.restore()
}
