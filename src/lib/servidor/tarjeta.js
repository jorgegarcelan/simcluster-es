// Las tarjetas que enseña X, en 1200 × 630: el mismo DNIA de la página, dibujado con el mismo código, la placa de una embajada, el cartel de una provincia y una citación.
import { join } from 'node:path'
import { createCanvas, GlobalFonts, loadImage, Path2D } from '@napi-rs/canvas'
import { usaLienzo } from '../comun/grabado.js'
import { MOTIVOS, motivo } from '../comun/citaciones.js'
import { bandera, dnia, escudo, FIRMA, lineas, tampon, texto, TITULAR } from '../comun/dnia.js'
import { embajada, enLargo } from '../comun/embajadas.js'
import { GEO } from '../comun/geo.js'
import { num } from '../comun/panel.js'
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

// El papel de una citación, como el de su página: lo impreso, en tinta, y lo que rellena una persona, a boli. a: a quién. por: el motivo
export function citacion(a, por) {
  const cv = createCanvas(1200, 630), x = cv.getContext('2d'), tinta = '#17141f', boli = '#1b2f6e', pon = (t, X, y, mas) => texto(x, t, X, y, { c: tinta, ...mas })
  x.fillStyle = '#0b5a3c'; x.fillRect(0, 0, 1200, 630); x.save(); x.shadowColor = '#17141f55'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = '#f1ecd9'; x.fillRect(40, 32, 1120, 566); x.restore()
  bandera(x, 88, 70, 108, 72); pon('República del Simcluster', 220, 100, { s: 32 }); pon('Registro Civil', 220, 138, { s: 32, p: 400 }); pon('Citación', 1112, 130, { f: TITULAR, p: 400, s: 64, a: 'right' })
  x.fillStyle = tinta; x.fillRect(88, 166, 1024, 4)
  pon('Se cita a', 88, 226, { s: 36 }); pon(`@${a}`, 84, 336, { f: TITULAR, p: 400, s: 124, max: 1028 })
  pon('Motivo', 88, 412, { s: 30 }); const l = lineas(x, MOTIVOS[motivo(por)], 700, `400 54px ${FIRMA}`)
  for (const [i, t] of l.entries()) pon(t, 88, 472 + i * 62, { f: FIRMA, p: 400, s: 54, c: boli, max: 740 })
  x.save(); x.translate(980, 500); x.rotate(-.14); x.globalAlpha = .9; x.strokeStyle = boli; x.lineWidth = 7; x.strokeRect(-140, -50, 280, 100); x.lineWidth = 2; x.strokeRect(-129, -39, 258, 78); pon('URGENTE', 0, 17, { f: TITULAR, p: 400, s: 46, c: boli, a: 'center', max: 236 }); x.restore()
  return cv.encode('png')
}
