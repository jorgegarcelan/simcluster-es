// Las tarjetas que enseña X, en 1200 × 630. Cada una es un objeto del país sobre la noche, con el grabado de su sección detrás: el mismo DNIA de la página, dibujado con el mismo código, la placa de una embajada, el cartel de una provincia, una citación en su sobre y las de las páginas. De qué están hechas, en materiales.js
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage, Path2D } from '@napi-rs/canvas'
import { CIX, resultado, votos } from '../comun/barometro.js'
import { usaLienzo } from '../comun/grabado.js'
import { MOTIVOS, motivo } from '../comun/citaciones.js'
import { bandera, dnia, escudo, FIRMA, lineas, LISA, renglones, tampon, TEXTO, texto, TITULAR, VERSAL } from '../comun/dnia.js'
import { embajada, enLargo } from '../comun/embajadas.js'
import { LLAVES } from '../comun/escudo.js'
import { GEO } from '../comun/geo.js'
import { hito, IDS, num } from '../comun/panel.js'
import { aQueVa, ARTICULOS } from '../comun/constitucion.js'
import { abre, cierra, enFrase, esDinero } from '../comun/concursos.js'
import { calcada, relieve } from '../comun/dinero.js'
import { MUESTRA } from '../comun/disenos.js'
import { nivel } from '../../componentes/mapa/provinciasDelMapa.js'
import { grabado, plancha } from '../comun/grabado.js'
import { caja, enCartel } from '../comun/provincia.js'
import { ALTO, ANCHO, anverso, reverso } from '../comun/postal.js'
import { MENSAJE } from '../comun/postales.js'
import { PROVINCIAS } from '../comun/provincias.js'
import { enRelieve } from '../comun/relieve.js'
import { foto } from './foto.js'
import { AMARILLO, BOLI, carne, guarda, hoja, laton, lienzo, NOCHE, pagina, papel, pluma, sobre, sombra, TINTA, VOTO } from './materiales.js'

globalThis.Path2D ??= Path2D; usaLienzo(() => createCanvas(1, 1)) // lo que dnia.js y grabado.js esperan del navegador
for (const [f, nombre] of [['special-gothic-latin-400-normal', 'Special Gothic'], ['special-gothic-latin-600-normal', 'Special Gothic'], ['special-gothic-latin-700-normal', 'Special Gothic'], ['special-gothic-expanded-one-latin-400-normal', 'Special Gothic Expanded One'], ['chivo-mono-latin-500-normal', 'Chivo Mono'], ['nothing-you-could-do-latin-400-normal', 'Nothing You Could Do']])
  GlobalFonts.registerFromPath(join(process.cwd(), 'src/lib/servidor/fuentes', `${f}.woff2`), nombre)
for (const [f, nombre] of [['raya', 'Buril Raya'], ['versal', 'Buril Versal'], ['lisa', 'Buril Lisa']]) GlobalFonts.registerFromPath(join(process.cwd(), 'src/lib/comun/letras', `${f}.woff2`), nombre)

const GORDA = { f: TITULAR, p: 400 }, ENORME = { f: VERSAL, p: 400 }, CHICA = { f: LISA, p: 400 } // como en DESIGN.md. X las enseña a menos de la mitad

export async function tarjeta({ a, n, t, k, p, e, j }) {
  const f = await foto(a), retrato = f && await loadImage(f.b).catch(() => null), fecha = new Date(t), suyo = createCanvas(1600, 1000), { cv, x } = await lienzo('nosotros')
  dnia(suyo, { arroba: a, numero: n, fecha, cargo: k?.[0], provincia: p, pais: e, ...(retrato && { foto: retrato }) }); tampon(suyo.getContext('2d'), fecha, 1, j)
  carne(x, suyo, 600, 311, 892, -.03)
  return guarda(cv)
}
// La de las páginas que no tienen otra: el DNIA de quien falta
export async function general() {
  const { cv, x, pon } = await pagina('nosotros'), suyo = createCanvas(1600, 1000); dnia(suyo, {})
  for (const [i, t] of ['Tus tuits', 'deciden', 'tu cargo'].entries()) pon(t, 200 + i * 84, { ...ENORME, s: 74, max: 470, ...(i === 2 && { c: AMARILLO }) })
  carne(x, suyo, 838, 318, 690, .045)
  return guarda(cv)
}

// La misma de su página, de esmalte y latón. Un nombre largo va en dos líneas, partido por donde queden más parecidas
export async function placa({ e, n, t }) {
  const { cv, x } = await lienzo(), W = 1080, H = 540, l = embajada(e).split(' '), largo = (...p) => Math.max(...p.map(s => s.length))
  const partes = l.map((_, i) => [l.slice(0, i).join(' '), l.slice(i).join(' ')]).slice(1).sort((a, b) => largo(...a) - largo(...b)), nombre = l.join(' ').length > 16 && partes[0] || [l.join(' ')], dos = nombre.length > 1, cy = dos ? 112 : 124
  x.translate(60, 42); sombra(x, () => { x.fillStyle = '#6b4c17'; x.beginPath(); x.roundRect(0, 4, W, H, 36); x.fill() })
  // El esmalte, más hondo por los bordes, con los rayos que salen del escudo y la ventana reflejada
  x.save(); x.beginPath(); x.roundRect(8, 8, W - 16, H - 16, 30); x.clip(); const g = x.createRadialGradient(W * .42, 60, 40, W / 2, cy, 760); g.addColorStop(0, '#b51c30'); g.addColorStop(.5, '#8c0f1e'); g.addColorStop(1, '#540813'); x.fillStyle = g; x.fillRect(0, 0, W, H)
  for (let i = 0; i < 240; i++) { const a = i / 240 * 2 * Math.PI; x.fillStyle = i % 2 ? '#ffffff0b' : '#00000014'; x.beginPath(); x.moveTo(W / 2 + 92 * Math.cos(a), cy + 92 * Math.sin(a)); x.arc(W / 2, cy, 1100, a, a + Math.PI / 120); x.fill() }
  x.fillStyle = '#ffd9d012'; for (const [a, b] of [[640, 150], [820, 30]]) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a + b, 0); x.lineTo(a + b - 300, H); x.lineTo(a - 300, H); x.fill() }
  x.shadowColor = '#200308'; x.shadowBlur = 26; x.lineWidth = 14; x.strokeStyle = '#6b4c17'; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 33); x.stroke(); x.restore()
  laton(x, W, H, x => {
    x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.roundRect(5, 5, W - 10, H - 10, 32); x.stroke()
    const c = 56, r = 56, q = Math.sqrt(r * r - 26 * 26), v = Math.atan2(26, q); x.lineWidth = 4; x.beginPath(); for (const [u, w, i] of [[c, c, 0], [W - c, c, 1], [W - c, H - c, 2], [c, H - c, 3]]) x.arc(u, w, r, Math.PI / 2 + v + i * Math.PI / 2, -v + i * Math.PI / 2, true); x.closePath(); x.stroke()
    for (const [u, w] of [[c, c], [W - c, c], [W - c, H - c], [c, H - c]]) { x.beginPath(); x.arc(u, w, 20, 0, 7); x.fill() }
  })
  const pon = (x, t, y, mas) => texto(x, t, W / 2, y, { c: '#fff', a: 'center', max: 900, ...mas }); x.font = `400 100px ${TITULAR}`; const s = Math.floor(Math.min(dos ? 98 : 140, ...nombre.map(t => 92000 / x.measureText(t).width)))
  for (const [i, t] of nombre.entries()) laton(x, W, H, x => pon(x, t, dos ? 322 + i * 92 : 390, { ...GORDA, s }), dos ? [246 + i * 92, 330 + i * 92] : [288, 400])
  for (const [dice, y, mas] of [['Embajada de la República en', dos ? 226 : 256, { ...CHICA, s: 34 }], [`N.º ${n}, abierta el ${enLargo(t)}`, 480, { s: 32 }]]) { pon(x, dice, y + 2, { ...mas, c: '#33030a' }); pon(x, dice, y, { ...mas, c: '#f3d894' }) }
  escudo(x, 138, W / 2 + 2, cy + 4, '#33030a', '#33030a'); const oro = x.createLinearGradient(0, 40, 20, 190); for (const [a, c] of [[0, '#fff1c4'], [.35, '#e2bd63'], [.55, '#b98a35'], [.62, '#f8e4ab'], [1, '#b5852f']]) oro.addColorStop(a, c); escudo(x, 138, W / 2, cy, oro, '#8a0f1d')
  for (const [i, [u, v]] of [[56, 56], [W - 56, 56], [W - 56, H - 56], [56, H - 56]].entries()) papel(x, u, v, .5 + i * .8, () => { x.fillStyle = '#4a3210'; x.fillRect(-17, -2.5, 34, 5) }) // la ranura de cada tornillo
  return guarda(cv)
}

// ---------- Las de las páginas. A la izquierda, lo que dice; a la derecha, su objeto. Ninguna lleva a nadie

// Quince figuras grabadas, que se repiten: no son nadie
const figuras = []
const figura = i => figuras[i % 15] ??= grabado(`${i % 15}`, { w: 47, h: 47, fondo: '#fff', paso: 2, escala: 1 })
// La del panel: cuánta gente hay y cuánta falta para la cifra redonda que toca. El muro son cien casillas, cada una un 1 % de esa cifra, y la amarilla es la siguiente que se llena. Sin n, porque no se sabe o no hay nadie, no lleva ninguna cifra
export async function poblacion(n) {
  const { cv, x, pon } = await pagina('panel'), meta = n && hito(n), llenas = n ? Math.floor(100 * n / meta) : 99, faltan = meta - n
  pon('Estado de la República', 96, { ...CHICA, s: 40 })
  if (n) { pon(num(n), 352, { ...ENORME, s: 300 }); pon(n === 1 ? 'persona' : 'personas', 414, { s: 52 }); pon(`${faltan === 1 ? 'Falta una' : `Faltan ${num(faltan)}`} para ser ${num(meta)}.`, 500, { s: 46 }) }
  else for (const [i, t] of ['Faltas', 'tú'].entries()) pon(t, 270 + i * 130, { ...GORDA, s: 140 })
  hoja(x, 588, 36, 558, 558, undefined, 30)
  for (let i = 0; i < 100; i++) {
    const X = 605 + i % 10 * 53, Y = 53 + Math.floor(i / 10) * 53
    x.save(); x.beginPath(); x.roundRect(X, Y, 47, 47, 6)
    if (i < llenas) { x.clip(); x.drawImage(figura(i), X, Y) } else if (i === llenas) { x.fillStyle = AMARILLO; x.fill() } else { x.fillStyle = '#17141f0f'; x.fill() }
    x.restore()
  }
  return guarda(cv)
}

// La del mapa, con los mismos verdes que en su página. hay: cuánta gente vive en cada una, como lo da cuantos(). Sin nadie, o si no se sabe, va liso y sin cifras
const TONOS = ['#0f5239', '#70ad8b', '#98c1a3', '#c0d4bb', '#fbf9f3'] // el verde de la bandera, cada vez con más papel
export async function censo(hay = {}) {
  const { cv, x, pon } = await pagina(), n = Object.keys(hay).length, vacias = IDS.length - n, k = .82
  pon('Quién vive', 100, { ...CHICA, s: 44 }); pon('en cada provincia', 150, { ...CHICA, s: 44 })
  if (n) { pon(num(n), 338, { ...ENORME, s: 170 }); pon(n === 1 ? 'provincia con gente' : 'provincias con gente', 392, { s: 38, max: 380 }); pon(vacias ? `${vacias === 1 ? 'Queda una vacía' : `Quedan ${vacias} vacías`}.` : 'No queda ninguna vacía.', 452, { s: 38, max: 340 }) }
  else { pon('Son 52.', 300, { s: 46 }); pon('Busca la tuya.', 356, { s: 46 }) }
  x.translate(364, -22); x.scale(k, k); x.lineJoin = 'round'; const canto = new Path2D(IDS.map(p => GEO[p].d).join(''))
  sombra(x, () => { x.fillStyle = '#021a11'; x.fill(canto) }); for (let i = 9; i > 0; i--) { x.save(); x.translate(0, i); x.fillStyle = '#062b1e'; x.fill(canto); x.restore() } // el país es una pieza, con su canto
  x.strokeStyle = '#062b1e'; x.lineWidth = 1.4; for (const p of IDS) { const d = new Path2D(GEO[p].d); x.fillStyle = TONOS[n ? nivel(hay[p] ?? 0) : 2]; x.fill(d); x.stroke(d) }
  return guarda(cv)
}

// La de la Constitución: el libro, cerrado, como al llegar a su página. La piel la pinta allí la tarjeta gráfica, que aquí no hay, así que es la foto que ya lleva el menú
export async function tapa() {
  const { cv, x, pon } = await pagina('estado'), libro = await loadImage(join(process.cwd(), 'public/menu/libro.webp')), n = ARTICULOS.length, w = 560, h = w * libro.height / libro.width
  pon('Constitución', 118, { ...GORDA, s: 68 })
  pon(num(n), 338, { ...ENORME, s: 200 }); pon('artículos', 396, { s: 52 }); pon(`Hay ${num(ARTICULOS.filter(a => !a.fijo).length)} que se pueden enmendar.`, 476, { s: 38 })
  sombra(x, () => x.drawImage(libro, 884 - w / 2, 314 - h / 2, w, h))
  return guarda(cv)
}

// La de los concursos: la papeleta del que está abierto, con la moneda a lápiz si va de dinero. c: ese concurso. Sin él, porque no hay ninguno o no se sabe, no dice de cuál es
const RANURA = 576 // a qué altura está la de la urna, en el fondo. Lo que queda por debajo ya ha entrado
const enLaUrna = (x, giro, f) => { x.save(); x.beginPath(); x.rect(0, 0, 1200, RANURA); x.clip(); papel(x, 864, 330, giro, f); x.restore() }
export async function papeleta(c) {
  const { cv, x, pon } = await pagina('participa'), tinta = TINTA
  pon('Concursos', 118, { ...GORDA, s: 76 })
  if (c) { for (const [i, t] of lineas(x, `Vota ${enFrase(c)}`, 500).entries()) pon(t, 250 + i * 66, { s: 58 }); pon(c.espera ? 'Desde el' : 'Hasta el', 430, { s: 40 }); pon(`${c.espera ? abre(c) : cierra(c)}.`, 480, { s: 40 }) }
  else for (const [i, t] of ['Lo que le falta', 'al país lo vota', 'su gente.'].entries()) pon(t, 250 + i * 66, { s: 58 })
  enLaUrna(x, .035, () => {
    hoja(x, -226, -276, 452, 560, VOTO)
    x.translate(0, -14)
    escudo(x, 84, -164, -206, tinta, '#f7e2c9'); texto(x, 'República del Simcluster', -112, -196, { s: 25, max: 310 }); x.fillStyle = tinta; x.fillRect(-196, -156, 392, 3)
    if (c && esDinero(c)) { const m = createCanvas(300, 300); calcada(m, MUESTRA, { h: relieve(MUESTRA, true), cruz: true }); x.drawImage(m, -76, -138) } else { x.lineWidth = 2; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-70, -30 + i * 88); x.lineTo(196, -30 + i * 88); x.stroke() } }
    casilla(x, -192, -30, 88)
    texto(x, 'Lo que gana se usa.', 0, 222, { s: 34, a: 'center' })
  })
  return guarda(cv)
}

// La de una candidatura, para quien pide el voto: su diseño, en grande, y su casilla ya marcada. b: su primera imagen. Sin ella, la moneda calcada con su nombre o, si no va de dinero, el nombre solo. ajena: la que enseña otra persona, que no pide el voto y lleva la casilla vacía
export async function papeletaDe(c, { texto: nombre }, b, ajena) {
  const { cv, x, pon } = await pagina('participa'), tinta = TINTA, W = 624, H = 540, img = b && await loadImage(b), moneda = !img && esDinero(c)
  pon(ajena ? 'Concurso' : 'Vota', 168, { ...GORDA, s: 124, max: 430 }); for (const [i, t] of lineas(x, enFrase(c), 430).entries()) pon(t, 248 + i * 56, { s: 48, max: 430 })
  pon(c.espera ? 'Desde el' : 'Hasta el', 430, { s: 40 }); pon(`${c.espera ? abre(c) : cierra(c)}.`, 480, { s: 40, max: 430 })
  enLaUrna(x, .02, () => {
    hoja(x, -W / 2, -H / 2 - 30, W, H + 60, VOTO); x.translate(0, -26)
    if (img) { const k = Math.min(576 / img.width, 404 / img.height), w = img.width * k, h = img.height * k; sombra(x, () => x.drawImage(img, -w / 2, -44 - h / 2, w, h)) }
    if (moneda) { const m = createCanvas(400, 400); calcada(m, MUESTRA, { h: relieve(MUESTRA, true), cruz: true, nombre }); x.drawImage(m, -200, -244) }
    if (img || moneda) { casilla(x, -288, 178, 68, ajena); texto(x, nombre, -196, 230, { ...CHICA, s: 46, c: tinta, max: 484, min: 24 }) }
    else { casilla(x, -264, -216, 96, ajena); for (const [i, t] of lineas(x, nombre, 528, `400 64px ${TITULAR}`).entries()) texto(x, t, -264, 10 + i * 84, { ...GORDA, s: 64, c: tinta, max: 528 }); x.fillStyle = tinta; x.fillRect(-264, 212, 528, 3) }
  })
  return guarda(cv)
}
// La casilla de la papeleta, con la equis si no va vacía
function casilla(x, X, Y, l, vacia) {
  x.strokeStyle = TINTA; x.lineWidth = 4; x.strokeRect(X, Y, l, l); if (vacia) return; x.strokeStyle = BOLI; x.lineWidth = 5; x.lineCap = 'round'
  papel(x, X - 2, Y - 4, 0, () => { x.scale(l / 52, l / 52); x.stroke(new Path2D('M7 11C20 21 34 36 51 47M48 5C36 18 21 33 6 53')) })
}

// La de los fundadores: tres sellos del álbum y el primer hueco libre
export async function album() {
  const { cv, x, pon } = await pagina('nosotros')
  pon('Fundadores', 118, { ...GORDA, s: 76 })
  for (const [i, t] of ['Quien ha hecho', 'el país sale en', 'un sello.'].entries()) pon(t, 240 + i * 62, { s: 54 })
  pon('Quedan huecos en el álbum.', 476, { s: 38 })
  for (const [i, [X, Y, giro, marco, tinta]] of [[736, 172, -.05, '#0b5a3c', '#2a1a10'], [1000, 164, .04, '#8c0f1e', '#1b2f6e'], [744, 466, .03, '#1b2f6e', '#8c0f1e']].entries()) papel(x, X, Y, giro, () => sello(x, i + 1, marco, tinta))
  papel(x, 1008, 452, -.03, () => { x.fillStyle = '#03160fd9'; x.fillRect(-98, -124, 196, 248); x.strokeStyle = AMARILLO; x.lineWidth = 4; x.setLineDash([12, 9]); x.strokeRect(-98, -124, 196, 248); texto(x, 'tú', 0, 26, { ...GORDA, s: 84, c: AMARILLO, a: 'center' }) })
  return guarda(cv)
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
export async function cartel(p, n, d, ya) {
  const { cv, x } = await pagina(), blanco = '#fff', [largo, nombre] = PROVINCIAS[p], { x: a, y: b, w, h } = caja(p), k = Math.min(430 / w, 430 / h), forma = new Path2D(GEO[p].d)
  if (n) enRelieve(x, p, 920, 300, 430)
  else { x.save(); x.translate(920 - (a + w / 2) * k, 300 - (b + h / 2) * k); x.scale(k, k); x.fillStyle = '#ffc62e14'; x.fill(forma); x.strokeStyle = AMARILLO; x.lineWidth = 5 / k; x.setLineDash([16 / k, 14 / k]); x.stroke(forma); x.restore() }
  const pon = (t, y, mas) => texto(x, t, 64, y, { c: blanco, max: 590, ...mas })
  pon(nombre, 128, { f: TITULAR, p: 400, s: 78 }); pon(largo, 176, { p: 400, s: 32 })
  if (n) { const s = pon(num(n), 392, { ...ENORME, s: 210 }); x.font = `400 ${s}px ${VERSAL}`; texto(x, n === 1 ? 'persona' : 'personas', 64 + x.measureText(num(n)).width + 20, 392, { c: blanco, s: 38 }) }
  else for (const [i, t] of (ya ? ['Se busca', 'a alguien'] : ['Se busca', 'a la primera', 'persona']).entries()) pon(t, 266 + i * 64, { f: TITULAR, p: 400, s: 60 })
  for (const [i, t] of lineas(x, enCartel(n, d, ya), 760).entries()) pon(t, 460 + i * 42, { s: 34, p: 600 })
  return guarda(cv)
}

// Una citación, como la de su página: la carta saliendo de su sobre. Lo impreso, en tinta, y lo que rellena una persona, a boli. a: a quién. por: el motivo. Sin a, la de la página, donde el hueco va a lápiz
export async function citacion(a, por) {
  const { cv, x } = await lienzo('nosotros'), pon = (t, X, y, mas) => texto(x, t, X, y, mas), quien = `@${a ?? 'quien_falte'}`
  papel(x, 600, 315, -.014, () => { x.translate(-600, -315); sobre(x, 44, 508, 1112, 190, [quien, 'Donde esté'], () => {
    hoja(x, 96, 32, 1008, 540)
    bandera(x, 140, 62, 96, 64); pon('República del Simcluster', 256, 88, { s: 30 }); pon('Registro Civil', 256, 122, { s: 30, p: 400 }); pon('Citación', 1060, 114, { ...GORDA, s: 60, a: 'right' })
    x.fillStyle = TINTA; x.fillRect(140, 146, 920, 4)
    pon('Se cita a', 140, 200, { s: 34 }); if (a) pon(quien, 136, 306, { ...GORDA, s: 116, max: 924 }); else pon(quien, 140, 300, { f: FIRMA, p: 400, s: 92, c: '#5f5a55', max: 900 })
    pon('Motivo', 140, 368, { s: 28 }); for (const [i, t] of lineas(x, MOTIVOS[motivo(por)], 640, `400 50px ${FIRMA}`).entries()) pon(t, 140, 424 + i * 56, { f: FIRMA, p: 400, s: 50, c: BOLI, max: 660 })
    papel(x, 938, 424, -.12, () => { x.globalAlpha = .9; x.strokeStyle = BOLI; x.lineWidth = 7; x.strokeRect(-132, -46, 264, 92); x.lineWidth = 2; x.strokeRect(-122, -36, 244, 72); pon('URGENTE', 0, 16, { ...CHICA, s: 43, c: BOLI, a: 'center', max: 222 }) })
  }) })
  return guarda(cv)
}

// Una postal, por los dos lados. d: la que da una() en postales.js. Sin ella, la de la página donde se escriben, que no es de nadie
export async function postal(d = { p: '44', de: 'tú', m: MENSAJE }) {
  const { cv, x } = await lienzo()
  for (const [X, Y, giro, k, cara] of [[336, 246, -.05, .68, anverso], [846, 378, .035, .72, reverso]]) papel(x, X, Y, giro, () => { x.scale(k, k); x.translate(-ANCHO / 2, -ALTO / 2); sombra(x, () => { x.fillStyle = '#fff'; x.fillRect(0, 0, ANCHO, ALTO) }); cara(x, d) })
  return guarda(cv)
}

// Las de las ideas: un pliego de firmas en blanco, con la pluma puesta donde va la tuya
export async function pliego() {
  const { cv, x, pon } = await pagina()
  for (const [i, t] of ['¿Qué le', 'falta', 'al país?'].entries()) pon(t, 150 + i * 90, { ...ENORME, s: 82 }); pon('Lo dices tú, y la gente lo firma.', 420, { s: 38, max: 470 })
  papel(x, 856, 356, -.08, () => {
    hoja(x, -262, -300, 524, 640); texto(x, 'Pliego de firmas', -218, -238, { ...CHICA, s: 34 }); escudo(x, 62, 190, -248, '#cf2232', '#f3efe6'); x.fillStyle = TINTA; x.fillRect(-218, -206, 436, 3)
    x.fillStyle = '#17141f40'; for (const [i, w] of [436, 436, 250].entries()) x.fillRect(-218, -150 + i * 46, w, 2)
    for (let i = 0; i < 6; i++) renglon(x, i, -218 + i % 2 * 228, 62 + (i >> 1) * 92)
  })
  pluma(x, 742, 420, -.62, 1.15)
  return guarda(cv)
}
// Donde se firma. El primero es el tuyo
function renglon(x, i, X, Y) {
  if (!i) { x.fillStyle = AMARILLO; x.fillRect(X, Y - 62, 208, 62) } x.fillStyle = TINTA; x.fillRect(X, Y, 208, 2); texto(x, `${i + 1}`, X + 6, Y - 8, { s: 20, p: 400 })
  if (!i) texto(x, 'tú', X + 46, Y - 14, { f: FIRMA, p: 400, s: 50, c: BOLI })
}
// La de una idea, para quien la cuenta: el mismo pliego, con lo que pide. La letra, todo lo grande que quepa
export async function pliegoDe({ texto: pide, articulo }) {
  const { cv, x, pon } = await pagina(), W = 548, H = 356, letra = s => `600 ${s}px ${TEXTO}`; let s = 62, l
  do { s -= 2; l = renglones(x, pide, W, letra(s)) } while (s > 24 && (l.length * s * 1.24 > H || l.some(t => x.measureText(t).width > W)))
  for (const [i, t] of ['¿Lo', 'firmas?'].entries()) pon(t, 170 + i * 92, { ...ENORME, s: 84, max: 400 }); for (const [i, t] of renglones(x, articulo ? aQueVa(articulo).replace('artículo ', 'artículo\u00a0') : 'Una idea para el país', 420, `700 38px ${TEXTO}`).entries()) pon(t, 340 + i * 46, { s: 38, max: 420 })
  papel(x, 836, 340, -.035, () => {
    hoja(x, -314, -312, 628, 660); texto(x, 'Pliego de firmas', -274, -250, { ...CHICA, s: 34 }); escudo(x, 62, 242, -262, '#cf2232', '#f3efe6'); x.fillStyle = TINTA; x.fillRect(-274, -220, W, 3)
    for (const [i, t] of l.entries()) texto(x, t, -274, -214 + (i + 1) * s * 1.24, { p: 600, s, max: W })
    renglon(x, 0, -274, 246)
  })
  pluma(x, 700, 566, -.02, 1) // tumbada, para no tapar lo que pide
  return guarda(cv)
}

// La de un número del BOS: su portada. n: el número. t: de qué día. No dice qué lleva, porque quien se va sale también de los números de antes
const APARTADOS = ['Altas en el padrón', 'Nombramientos', 'Relaciones exteriores', 'Disposiciones', 'Concursos', 'Anuncios']
export async function portada(n, t) {
  const { cv, x, pon } = await pagina('estado')
  pon('BOS', 226, { ...ENORME, s: 200 }); pon('Boletín Oficial', 296, { ...GORDA, s: 46 }); pon('del Simcluster', 348, { ...GORDA, s: 46 }); pon(`Número ${num(n)}`, 440, { s: 46 }); pon(enLargo(t), 490, { s: 34, p: 400 })
  papel(x, 872, 356, .045, () => {
    for (let i = 3; i > 0; i--) { x.save(); x.translate(i * 3, i * 4); hoja(x, -270, -310, 540, 720); x.restore() } hoja(x, -270, -310, 540, 720)
    escudo(x, 74, -206, -236, '#cf2232', '#fff'); texto(x, 'Boletín Oficial', -156, -242, { ...CHICA, s: 23 }); texto(x, 'del Simcluster', -156, -214, { ...CHICA, s: 23 }); texto(x, 'BOS', 234, -212, { ...ENORME, s: 58, a: 'right' })
    x.fillStyle = '#f1ecd9'; x.fillRect(-232, -180, 464, 48); x.fillStyle = TINTA; x.fillRect(-232, -182, 464, 3); x.fillRect(-232, -133, 464, 1.5); texto(x, `Núm. ${num(n)}`, -220, -148, { ...CHICA, s: 22 }); texto(x, enLargo(t), 220, -149, { s: 19, a: 'right' })
    texto(x, 'Sumario', -232, -82, { ...CHICA, s: 32 })
    for (const [i, a] of APARTADOS.entries()) { const Y = -34 + i * 46; texto(x, a, -232, Y, { p: 400, s: 25 }); const w = x.measureText(a).width; x.fillStyle = '#17141f80'; for (let X = -220 + w; X < 226; X += 8) x.fillRect(X, Y - 3, 2.5, 2.5) }
    x.fillStyle = '#17141f26'; for (let c = 0; c < 2; c++) for (let i = 0; i < 5; i++) x.fillRect(-232 + c * 240, 256 + i * 16, 224, 5)
  })
  return guarda(cv)
}

// ---------- El barómetro del CIX
const llaves = (x, X, Y, w, tinta, hueco) => { const [a, b, ancho] = CIX.caja, k = w / ancho; x.save(); x.translate(X, Y); x.scale(k, k); x.translate(-a, -b); x.fillStyle = tinta; for (const d of [LLAVES, CIX.bocadillo]) x.fill(new Path2D(d)); x.fillStyle = hueco; x.fill(new Path2D(CIX.huecos)); x.strokeStyle = tinta; x.lineWidth = CIX.grueso; x.stroke(new Path2D(CIX.aspa)); x.restore() }
// La de la página: el logo, en grande
export async function cix() {
  const { cv, x, pon } = await pagina('estado')
  pon('Barómetro', 190, { ...ENORME, s: 82 }); pon('del CIX', 276, { ...ENORME, s: 82 })
  for (const [i, t] of ['Se vota en X, y el', 'resultado sale aquí.'].entries()) pon(t, 372 + i * 50, { s: 42 })
  sombra(x, () => llaves(x, 620, 88, 520, '#fff', NOCHE))
  return guarda(cv)
}
// La de un resultado: a la izquierda, la pregunta, y a la derecha, lo que ha salido, en el bocadillo del logo. e: la encuesta, que ya está cerrada
export async function resultadoDe(e) {
  const { cv, x, pon } = await pagina('estado'), W = 480, H = 250, letra = s => `400 ${s}px ${TITULAR}`; let s = 62, l
  do { s -= 2; l = renglones(x, e.pregunta, W, letra(s)) } while (s > 20 && (l.length * s * 1.1 > H || l.some(t => x.measureText(t).width > W)))
  llaves(x, 60, 46, 98, '#fff', NOCHE); for (const [i, t] of ['El barómetro', 'del CIX'].entries()) texto(x, t, 176, 82 + i * 34, { ...CHICA, s: 28, c: '#fff' })
  for (const [i, t] of l.entries()) pon(t, 176 + (i + 1) * s * 1.1, { ...GORDA, s, max: W })
  pon(e.votos ? `${votos(e.votos)} en X.` : 'No ha votado nadie.', 500, { s: 34 })
  const X = 600, Y = 46, w = 544, h = 478, r = resultado(e), k = r.length > 3 ? 1 : 1.3, alto = (h - 48) / r.length, tope = Math.max(1, ...r.map(o => o.n)), a = X + 36, largo = w - 72
  sombra(x, () => { x.fillStyle = '#fffefb'; x.beginPath(); x.roundRect(X, Y, w, h, 36); x.moveTo(X + 70, Y + h - 2); x.lineTo(X + 170, Y + h - 2); x.lineTo(X + 70, Y + h + 72); x.fill() })
  for (const [i, o] of r.entries()) {
    const y = Y + 24 + (i + .5) * alto; x.font = `400 ${44 * k}px ${LISA}`; const mide = x.measureText(o.parte).width
    texto(x, o.parte, a + largo, y, { ...CHICA, s: 44 * k, a: 'right' }); texto(x, o.que, a, y, { s: Math.round(34 * k), max: largo - mide - 20, min: 20 })
    x.fillStyle = o.gana ? '#0b5a3c' : '#a9c4b6'; x.beginPath(); x.roundRect(a, y + 18, Math.max(6, largo * o.n / tope), 26 * k, 8); x.fill()
  }
  return guarda(cv)
}
