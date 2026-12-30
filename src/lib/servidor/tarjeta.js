// Las tarjetas que enseña X, en 1200 × 630: el mismo DNIA de la página, dibujado con el mismo código, la placa de una embajada y el cartel de una provincia.
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage, Path2D } from '@napi-rs/canvas'
import { grabado, usaLienzo } from '../comun/grabado.js'
import { dnia, escudo, lineas, tampon, texto, TITULAR } from '../comun/dnia.js'
import { embajada, enLargo } from '../comun/embajadas.js'
import { GEO } from '../comun/geo.js'
import { hito, num } from '../comun/panel.js'
import { caja, enCartel } from '../comun/provincia.js'
import { PROVINCIAS } from '../comun/provincias.js'
import { WEB } from '../comun/web.js'
import { foto } from './foto.js'

globalThis.Path2D ??= Path2D; usaLienzo(() => createCanvas(1, 1)) // lo que dnia.js y grabado.js esperan del navegador
for (const [f, nombre] of [['special-gothic-latin-400-normal', 'Special Gothic'], ['special-gothic-latin-600-normal', 'Special Gothic'], ['special-gothic-latin-700-normal', 'Special Gothic'], ['special-gothic-expanded-one-latin-400-normal', 'Special Gothic Expanded One'], ['chivo-mono-latin-500-normal', 'Chivo Mono'], ['nothing-you-could-do-latin-400-normal', 'Nothing You Could Do']])
  GlobalFonts.registerFromPath(join(process.cwd(), 'src/lib/servidor/fuentes', `${f}.woff2`), nombre)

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

// La del panel: cuánta gente hay y cuánta falta para la cifra redonda que toca. El muro son cien casillas, cada una un 1 % de esa cifra, y la amarilla es la siguiente que se llena. Sin n, porque no se sabe o no hay nadie, no lleva ninguna cifra
export function poblacion(n) {
  const cv = createCanvas(1200, 630), x = cv.getContext('2d'), blanco = '#fff', meta = n && hito(n), llenas = n ? Math.floor(100 * n / meta) : 99, faltan = meta - n
  const pon = (t, y, mas) => texto(x, t, 64, y, { c: blanco, max: 500, ...mas })
  x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630)
  pon('Estado de la República', 96, { f: TITULAR, p: 400, s: 40 })
  if (n) { pon(num(n), 352, { f: TITULAR, p: 400, s: 300 }); pon(n === 1 ? 'persona' : 'personas', 414, { s: 52 }); pon(`${faltan === 1 ? 'Falta una' : `Faltan ${num(faltan)}`} para ser ${num(meta)}.`, 500, { s: 46 }) }
  else for (const [i, t] of ['Faltas', 'tú'].entries()) pon(t, 270 + i * 130, { f: TITULAR, p: 400, s: 140 })
  pon(new URL(WEB).host, 580, { p: 400, s: 26 })
  for (let i = 0; i < 100; i++) {
    const X = 612 + i % 10 * 53, Y = 53 + Math.floor(i / 10) * 53
    x.save(); x.beginPath(); x.roundRect(X, Y, 47, 47, 6)
    if (i < llenas) { x.clip(); x.drawImage(figura(i), X, Y) } else if (i === llenas) { x.fillStyle = '#ffc62e'; x.fill() } else { x.lineWidth = 2; x.setLineDash([5, 4]); x.strokeStyle = blanco; x.stroke() }
    x.restore()
  }
  return cv.encode('png')
}
// Quince figuras grabadas, que se repiten: no son nadie
const figuras = []
const figura = i => figuras[i % 15] ??= grabado(`${i % 15}`, { w: 47, h: 47, fondo: '#fff', paso: 2, escala: 1 })

// El cartel de una provincia: cuánta gente vive en ella, con quién se pica y su forma, que va a rayas si está por estrenar. n: cuánta gente. d: su derbi. ya: si está estrenada, que puede haberse quedado sin nadie
export function cartel(p, n, d, ya) {
  const cv = createCanvas(1200, 630), x = cv.getContext('2d'), blanco = '#fff', amarillo = '#ffc62e', [largo, nombre] = PROVINCIAS[p], { x: a, y: b, w, h } = caja(p), k = Math.min(430 / w, 430 / h), forma = new Path2D(GEO[p].d)
  x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630)
  x.save(); x.translate(920 - (a + w / 2) * k, 300 - (b + h / 2) * k); x.scale(k, k); x.fillStyle = x.strokeStyle = amarillo
  if (n) x.fill(forma); else { x.lineWidth = 5 / k; x.setLineDash([16 / k, 14 / k]); x.stroke(forma) }
  x.restore()
  const pon = (t, y, mas) => texto(x, t, 64, y, { c: blanco, max: 590, ...mas })
  pon(nombre, 128, { f: TITULAR, p: 400, s: 78 }); pon(largo, 176, { p: 400, s: 32 })
  if (n) { const s = pon(num(n), 408, { f: TITULAR, p: 400, s: 220 }); x.font = `400 ${s}px ${TITULAR}`; texto(x, n === 1 ? 'persona' : 'personas', 64 + x.measureText(num(n)).width + 20, 408, { c: blanco, s: 38 }) }
  else for (const [i, t] of (ya ? ['Se busca', 'a alguien'] : ['Se busca', 'a la primera', 'persona']).entries()) pon(t, 272 + i * 68, { f: TITULAR, p: 400, s: 62 })
  for (const [i, t] of lineas(x, enCartel(n, d, ya), 760).entries()) pon(t, 476 + i * 42, { s: 34, p: 600 })
  pon(new URL(WEB).host, 580, { p: 400, s: 26 })
  return cv.encode('png')
}
