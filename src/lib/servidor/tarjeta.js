// Las tarjetas que enseña X, en 1200 × 630: el mismo DNIA de la página, dibujado con el mismo código, la placa de una embajada, el cartel de una provincia y una citación.
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage, Path2D } from '@napi-rs/canvas'
import { usaLienzo } from '../comun/grabado.js'
import { MOTIVOS, motivo } from '../comun/citaciones.js'
import { bandera, dnia, escudo, FIRMA, lineas, LISA, tampon, texto, TITULAR, VERSAL } from '../comun/dnia.js'
import { embajada, enLargo } from '../comun/embajadas.js'
import { GEO } from '../comun/geo.js'
import { hito, IDS, num } from '../comun/panel.js'
import { ARTICULOS } from '../comun/constitucion.js'
import { abre, cierra, enFrase, esDinero } from '../comun/concursos.js'
import { calcada, relieve } from '../comun/dinero.js'
import { MUESTRA } from '../comun/disenos.js'
import { nivel } from '../../componentes/mapa/provinciasDelMapa.js'
import { grabado, plancha } from '../comun/grabado.js'
import { caja, enCartel } from '../comun/provincia.js'
import { PROVINCIAS } from '../comun/provincias.js'
import { WEB } from '../comun/web.js'
import { foto } from './foto.js'

globalThis.Path2D ??= Path2D; usaLienzo(() => createCanvas(1, 1)) // lo que dnia.js y grabado.js esperan del navegador
for (const [f, nombre] of [['special-gothic-latin-400-normal', 'Special Gothic'], ['special-gothic-latin-600-normal', 'Special Gothic'], ['special-gothic-latin-700-normal', 'Special Gothic'], ['special-gothic-expanded-one-latin-400-normal', 'Special Gothic Expanded One'], ['chivo-mono-latin-500-normal', 'Chivo Mono'], ['nothing-you-could-do-latin-400-normal', 'Nothing You Could Do']])
  GlobalFonts.registerFromPath(join(process.cwd(), 'src/lib/servidor/fuentes', `${f}.woff2`), nombre)
for (const [f, nombre] of [['raya', 'Buril Raya'], ['versal', 'Buril Versal'], ['lisa', 'Buril Lisa']]) GlobalFonts.registerFromPath(join(process.cwd(), 'src/lib/comun/letras', `${f}.woff2`), nombre)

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

// ---------- Las de las páginas. A la izquierda, lo que dice; a la derecha, su papel. Ninguna lleva a nadie
const pagina = () => { const cv = createCanvas(1200, 630), x = cv.getContext('2d'); x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630); texto(x, new URL(WEB).host, 64, 580, { c: '#fff', p: 400, s: 26 }); return { cv, x, pon: (t, y, mas) => texto(x, t, 64, y, { c: '#fff', max: 500, ...mas }) } }
const GORDA = { f: TITULAR, p: 400 }, ENORME = { f: VERSAL, p: 400 }, CHICA = { f: LISA, p: 400 } // como en DESIGN.md. X las enseña a menos de la mitad
const papel = (x, X, Y, giro, f) => { x.save(); x.translate(X, Y); x.rotate(giro); f(); x.restore() }
const sombra = (x, f) => { x.save(); x.shadowColor = '#17141f55'; x.shadowBlur = 24; x.shadowOffsetY = 8; f(); x.restore() }

// Quince figuras grabadas, que se repiten: no son nadie
const figuras = []
const figura = i => figuras[i % 15] ??= grabado(`${i % 15}`, { w: 47, h: 47, fondo: '#fff', paso: 2, escala: 1 })
// La del panel: cuánta gente hay y cuánta falta para la cifra redonda que toca. El muro son cien casillas, cada una un 1 % de esa cifra, y la amarilla es la siguiente que se llena. Sin n, porque no se sabe o no hay nadie, no lleva ninguna cifra
export function poblacion(n) {
  const { cv, x, pon } = pagina(), meta = n && hito(n), llenas = n ? Math.floor(100 * n / meta) : 99, faltan = meta - n
  pon('Estado de la República', 96, { ...CHICA, s: 40 })
  if (n) { pon(num(n), 352, { ...ENORME, s: 300 }); pon(n === 1 ? 'persona' : 'personas', 414, { s: 52 }); pon(`${faltan === 1 ? 'Falta una' : `Faltan ${num(faltan)}`} para ser ${num(meta)}.`, 500, { s: 46 }) }
  else for (const [i, t] of ['Faltas', 'tú'].entries()) pon(t, 270 + i * 130, { ...GORDA, s: 140 })
  for (let i = 0; i < 100; i++) {
    const X = 612 + i % 10 * 53, Y = 53 + Math.floor(i / 10) * 53
    x.save(); x.beginPath(); x.roundRect(X, Y, 47, 47, 6)
    if (i < llenas) { x.clip(); x.drawImage(figura(i), X, Y) } else if (i === llenas) { x.fillStyle = '#ffc62e'; x.fill() } else { x.lineWidth = 2; x.setLineDash([5, 4]); x.strokeStyle = '#fff'; x.stroke() }
    x.restore()
  }
  return cv.encode('png')
}

// La del mapa, con los mismos verdes que en su página. hay: cuánta gente vive en cada una, como lo da cuantos(). Sin nadie, o si no se sabe, va liso y sin cifras
const TONOS = ['#07402b', '#70ad8b', '#98c1a3', '#c0d4bb', '#f1ecd9'] // el verde de la bandera, cada vez con más papel
export function censo(hay = {}) {
  const { cv, x, pon } = pagina(), n = Object.keys(hay).length, vacias = IDS.length - n, k = .82
  pon('Quién vive', 100, { ...CHICA, s: 44 }); pon('en cada provincia', 150, { ...CHICA, s: 44 })
  if (n) { pon(num(n), 338, { ...ENORME, s: 170 }); pon(n === 1 ? 'provincia con gente' : 'provincias con gente', 392, { s: 38, max: 380 }); pon(vacias ? `${vacias === 1 ? 'Queda una vacía' : `Quedan ${vacias} vacías`}.` : 'No queda ninguna vacía.', 452, { s: 38, max: 340 }) }
  else { pon('Son 52.', 300, { s: 46 }); pon('Busca la tuya.', 356, { s: 46 }) }
  x.translate(364, -22); x.scale(k, k); x.strokeStyle = '#0b5a3c'; x.lineWidth = 1.3; x.lineJoin = 'round'
  for (const p of IDS) { const d = new Path2D(GEO[p].d); x.fillStyle = TONOS[n ? nivel(hay[p] ?? 0) : 2]; x.fill(d); x.stroke(d) }
  return cv.encode('png')
}

// La de la Constitución: el libro, cerrado, como al llegar a su página. La piel la pinta allí la tarjeta gráfica, que aquí no hay, así que tapa.webp es esa misma tapa, guardada
export async function tapa() {
  const { cv, x, pon } = pagina(), piel = await loadImage(join(process.cwd(), 'src/lib/servidor/tapa.webp')), n = ARTICULOS.length
  pon('Constitución', 118, { ...GORDA, s: 76 })
  pon(num(n), 338, { ...ENORME, s: 200 }); pon('artículos', 396, { s: 52 }); pon(`Hay ${num(ARTICULOS.filter(a => !a.fijo).length)} que se pueden enmendar.`, 476, { s: 38 })
  papel(x, 872, 304, -.09, () => {
    sombra(x, () => { x.fillStyle = '#6d1220'; x.beginPath(); x.roundRect(-214, -256, 436, 552, [3, 8, 8, 3]); x.fill() })
    x.fillStyle = '#6d1220'; for (let i = 0; i < 8; i++) { x.beginPath(); x.roundRect(200, -240 + i * 60, 58, 52, 8); x.fill() }
    x.fillStyle = '#e2bd63'; x.fillRect(-206, 260, 424, 27)
    x.beginPath(); x.roundRect(-218, -268, 436, 536, [3, 8, 8, 3]); x.clip(); x.drawImage(piel, -218, -268, 436, 536)
  })
  return cv.encode('png')
}

// La de los concursos: la papeleta del que está abierto, con la moneda a lápiz si va de dinero. c: ese concurso. Sin él, porque no hay ninguno o no se sabe, no dice de cuál es
export function papeleta(c) {
  const { cv, x, pon } = pagina(), tinta = '#17141f'
  pon('Concursos', 118, { ...GORDA, s: 76 })
  if (c) { for (const [i, t] of lineas(x, `Vota ${enFrase(c)}`, 560).entries()) pon(t, 250 + i * 66, { s: 58 }); pon(c.espera ? 'Desde el' : 'Hasta el', 430, { s: 40 }); pon(`${c.espera ? abre(c) : cierra(c)}.`, 480, { s: 40 }) }
  else for (const [i, t] of ['Lo que le falta', 'al país lo vota', 'su gente.'].entries()) pon(t, 250 + i * 66, { s: 58 })
  papel(x, 884, 312, .05, () => {
    sombra(x, () => { x.fillStyle = '#eed3b3'; x.fillRect(-226, -262, 452, 524) })
    escudo(x, 84, -164, -206, tinta, '#eed3b3'); texto(x, 'República del Simcluster', -112, -196, { s: 25, max: 310 }); x.fillStyle = tinta; x.fillRect(-196, -156, 392, 3)
    if (c && esDinero(c)) { const m = createCanvas(300, 300); calcada(m, MUESTRA, { h: relieve(MUESTRA, true), cruz: true }); x.drawImage(m, -76, -138) } else { x.lineWidth = 2; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-70, -30 + i * 88); x.lineTo(196, -30 + i * 88); x.stroke() } }
    casilla(x, -192, -30, 88)
    texto(x, 'Lo que gana se usa.', 0, 222, { s: 34, a: 'center' })
  })
  return cv.encode('png')
}

// La de una candidatura, para quien pide el voto: su diseño, en grande, y su casilla ya marcada. b: su primera imagen. Sin ella, la moneda calcada con su nombre o, si no va de dinero, el nombre solo
export async function papeletaDe(c, { texto: nombre }, b) {
  const { cv, x, pon } = pagina(), tinta = '#17141f', W = 624, H = 540, img = b && await loadImage(b), moneda = !img && esDinero(c)
  pon('Vota', 168, { ...GORDA, s: 124, max: 430 }); for (const [i, t] of lineas(x, enFrase(c), 430).entries()) pon(t, 248 + i * 56, { s: 48, max: 430 })
  pon(c.espera ? 'Desde el' : 'Hasta el', 430, { s: 40 }); pon(`${c.espera ? abre(c) : cierra(c)}.`, 480, { s: 40, max: 430 })
  papel(x, 844, 312, .03, () => {
    sombra(x, () => { x.fillStyle = '#eed3b3'; x.fillRect(-W / 2, -H / 2, W, H) })
    if (img) { const k = Math.min(576 / img.width, 404 / img.height), w = img.width * k, h = img.height * k; sombra(x, () => x.drawImage(img, -w / 2, -44 - h / 2, w, h)) }
    if (moneda) { const m = createCanvas(400, 400); calcada(m, MUESTRA, { h: relieve(MUESTRA, true), cruz: true, nombre }); x.drawImage(m, -200, -244) }
    if (img || moneda) { casilla(x, -288, 178, 68); texto(x, nombre, -196, 230, { ...CHICA, s: 46, c: tinta, max: 484, min: 24 }) }
    else { casilla(x, -264, -216, 96); for (const [i, t] of lineas(x, nombre, 528, `400 64px ${TITULAR}`).entries()) texto(x, t, -264, 10 + i * 84, { ...GORDA, s: 64, c: tinta, max: 528 }); x.fillStyle = tinta; x.fillRect(-264, 212, 528, 3) }
  })
  return cv.encode('png')
}
// La casilla de la papeleta, con la equis
function casilla(x, X, Y, l) {
  x.strokeStyle = '#17141f'; x.lineWidth = 4; x.strokeRect(X, Y, l, l); x.strokeStyle = '#1b2f6e'; x.lineWidth = 5; x.lineCap = 'round'
  papel(x, X - 2, Y - 4, 0, () => { x.scale(l / 52, l / 52); x.stroke(new Path2D('M7 11C20 21 34 36 51 47M48 5C36 18 21 33 6 53')) })
}

// La de los fundadores: tres sellos del álbum y el primer hueco libre
export function album() {
  const { cv, x, pon } = pagina()
  pon('Fundadores', 118, { ...GORDA, s: 76 })
  for (const [i, t] of ['Quien ha hecho', 'el país sale en', 'un sello.'].entries()) pon(t, 240 + i * 62, { s: 54 })
  pon('Quedan huecos en el álbum.', 476, { s: 38 })
  for (const [i, [X, Y, giro, marco, tinta]] of [[736, 172, -.05, '#0b5a3c', '#2a1a10'], [1000, 164, .04, '#8c0f1e', '#1b2f6e'], [744, 466, .03, '#1b2f6e', '#8c0f1e']].entries()) papel(x, X, Y, giro, () => sello(x, i + 1, marco, tinta))
  papel(x, 1008, 452, -.03, () => { x.strokeStyle = '#ffc62e'; x.lineWidth = 4; x.setLineDash([12, 9]); x.strokeRect(-98, -124, 196, 248); texto(x, 'tú', 0, 26, { ...GORDA, s: 84, c: '#ffc62e', a: 'center' }) })
  return cv.encode('png')
}
function sello(x, n, marco, tinta) { // el de Sello.jsx, con una figura en vez del retrato y sin firma
  const w = 208, h = 280, d = 16, m = 14, l = w - 2 * m, s = createCanvas(w, h), y = s.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, w, h)
  y.globalCompositeOperation = 'destination-out'; for (const [largo, punto] of [[w, i => [[i, 0], [i, h]]], [h, i => [[0, i], [w, i]]]]) for (let i = 0; i <= largo; i += largo / Math.round(largo / d)) for (const [a, b] of punto(i)) { y.beginPath(); y.arc(a, b, 5, 0, 7); y.fill() }
  y.globalCompositeOperation = 'source-over'; y.fillStyle = marco; y.fillRect(m, m, l, h - 2 * m); y.drawImage(plancha(`figura ${n + 1}`, { marco, tinta, papel: '#fff' }), m, 46, l, l * 1.04); y.strokeStyle = '#fff'; y.lineWidth = 1.3; y.strokeRect(m + 4, m + 4, l - 8, h - 2 * m - 8)
  texto(y, 'Simcluster', w / 2, 40, { ...CHICA, s: 20, c: '#fff', a: 'center', max: l - 16 }); texto(y, `${n}`, m + 12, h - m - 12, { ...CHICA, s: 26, c: '#fff' })
  sombra(x, () => x.drawImage(s, -w / 2, -h / 2))
}

// Las que llevan un dato que cambia. No se dibuja otra vez la que ya está hecha, aunque alguien la pida sin parar. v: lo que se ve, o nada si no se sabe, y entonces se guarda poco
const hechas = new Map()
export async function responde(cual, v, dibuja) {
  let ya = hechas.get(cual); if (!ya || ya.v !== v) { ya = { v, png: await dibuja() }; hechas.delete(cual); if (hechas.size >= 60) hechas.delete(hechas.keys().next().value); hechas.set(cual, ya) } // hay una por candidatura, y no caben todas las que pueda haber
  const s = v ? 300 : 15; return new Response(ya.png, { headers: { 'content-type': 'image/png', 'cache-control': `public, max-age=${s}, s-maxage=${s}` } })
}

// El cartel de una provincia: cuánta gente vive en ella, con quién se pica y su forma, que va a rayas si está por estrenar. n: cuánta gente. d: su derbi. ya: si está estrenada, que puede haberse quedado sin nadie
export function cartel(p, n, d, ya) {
  const cv = createCanvas(1200, 630), x = cv.getContext('2d'), blanco = '#fff', amarillo = '#ffc62e', [largo, nombre] = PROVINCIAS[p], { x: a, y: b, w, h } = caja(p), k = Math.min(430 / w, 430 / h), forma = new Path2D(GEO[p].d)
  x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630)
  x.save(); x.translate(920 - (a + w / 2) * k, 300 - (b + h / 2) * k); x.scale(k, k); x.fillStyle = x.strokeStyle = amarillo
  if (n) x.fill(forma); else { x.lineWidth = 5 / k; x.setLineDash([16 / k, 14 / k]); x.stroke(forma) }
  x.restore()
  const pon = (t, y, mas) => texto(x, t, 64, y, { c: blanco, max: 590, ...mas })
  pon(nombre, 128, { f: TITULAR, p: 400, s: 78 }); pon(largo, 176, { p: 400, s: 32 })
  if (n) { const s = pon(num(n), 408, { ...ENORME, s: 220 }); x.font = `400 ${s}px ${VERSAL}`; texto(x, n === 1 ? 'persona' : 'personas', 64 + x.measureText(num(n)).width + 20, 408, { c: blanco, s: 38 }) }
  else for (const [i, t] of (ya ? ['Se busca', 'a alguien'] : ['Se busca', 'a la primera', 'persona']).entries()) pon(t, 272 + i * 68, { f: TITULAR, p: 400, s: 62 })
  for (const [i, t] of lineas(x, enCartel(n, d, ya), 760).entries()) pon(t, 476 + i * 42, { s: 34, p: 600 })
  pon(new URL(WEB).host, 580, { p: 400, s: 26 })
  return cv.encode('png')
}

// El papel de una citación, como el de su página: lo impreso, en tinta, y lo que rellena una persona, a boli. a: a quién. por: el motivo
export function citacion(a, por) {
  const cv = createCanvas(1200, 630), x = cv.getContext('2d'), tinta = '#17141f', boli = '#1b2f6e', pon = (t, X, y, mas) => texto(x, t, X, y, { c: tinta, ...mas })
  x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630); x.save(); x.shadowColor = '#17141f55'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = '#f1ecd9'; x.fillRect(40, 32, 1120, 566); x.restore()
  bandera(x, 88, 70, 108, 72); pon('República del Simcluster', 220, 100, { s: 32 }); pon('Registro Civil', 220, 138, { s: 32, p: 400 }); pon('Citación', 1112, 130, { f: TITULAR, p: 400, s: 64, a: 'right' })
  x.fillStyle = tinta; x.fillRect(88, 166, 1024, 4)
  pon('Se cita a', 88, 226, { s: 36 }); pon(`@${a}`, 84, 336, { f: TITULAR, p: 400, s: 124, max: 1028 })
  pon('Motivo', 88, 412, { s: 30 }); const l = lineas(x, MOTIVOS[motivo(por)], 700, `400 54px ${FIRMA}`)
  for (const [i, t] of l.entries()) pon(t, 88, 472 + i * 62, { f: FIRMA, p: 400, s: 54, c: boli, max: 740 })
  x.save(); x.translate(980, 500); x.rotate(-.14); x.globalAlpha = .9; x.strokeStyle = boli; x.lineWidth = 7; x.strokeRect(-140, -50, 280, 100); x.lineWidth = 2; x.strokeRect(-129, -39, 258, 78); pon('URGENTE', 0, 17, { ...CHICA, s: 46, c: boli, a: 'center', max: 236 }); x.restore()
  return cv.encode('png')
}
