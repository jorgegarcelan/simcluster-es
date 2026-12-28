// Las imágenes que se hacen una vez y se guardan en el repositorio: la de compartir la web, la de cada provincia y la lámina del mapa.
// Se dibujan en /juego/imagenes, que solo existe en local.
import { CANARIAS, GEO } from '../comun/geo.js'
import { asientos } from './carteles.js'
import { PROVINCIAS } from './datos.js'
import { C, TIERRA, TITULAR, bandera, prepara, rotulos, texto } from './dibujo.js'

const conBorde = (x, X, Y, w, h) => { bandera(x, X, Y, w, h); x.strokeStyle = '#fff'; x.lineWidth = 2; x.strokeRect(X, Y, w, h) }

// El mapa oficial, con los nombres. e es la escala
function mapa(x, X, Y, e) {
  x.save(); x.translate(X, Y); x.scale(e, e)
  x.lineJoin = 'round'; x.strokeStyle = C.bosque; x.lineWidth = 1.3
  for (const g of Object.values(GEO)) { const d = new Path2D(g.d); x.fillStyle = TIERRA[g.c]; x.fill(d); x.stroke(d) }
  x.strokeStyle = '#ffffff80'; x.lineWidth = 1.2; x.stroke(new Path2D(CANARIAS))
  for (const r of rotulos()) {
    if (r.ancla) {
      x.strokeStyle = '#ffffffb0'; x.lineWidth = 1
      x.beginPath(); x.moveTo(...r.ancla); x.lineTo(r.x, r.y + (r.y < r.ancla[1] ? 7 : -11)); x.stroke()
    }
    x.font = '700 13.5px "Special Gothic"'; x.fontStretch = 'extra-condensed'; x.textAlign = 'center'; x.fillStyle = r.mar ? '#fff' : C.tinta
    r.lineas.forEach((l, i) => x.fillText(l, r.x, r.y + 4 + (i - (r.lineas.length - 1) / 2) * 12.5))
  }
  x.restore()
}

// Lo que ocupa una provincia dentro del mapa
function caja(d) {
  const crea = n => document.createElementNS('http://www.w3.org/2000/svg', n), svg = crea('svg'), trazo = crea('path')
  trazo.setAttribute('d', d); svg.append(trazo); document.body.append(svg)
  const b = trazo.getBBox(); svg.remove()
  return b
}

// La silueta de una provincia, tan grande como quepa en W × H
function silueta(x, id, X, Y, W, H) {
  const { d } = GEO[id], b = caja(d), k = Math.min(W / b.width, H / b.height)
  x.save(); x.translate(X + (W - b.width * k) / 2 - b.x * k, Y + (H - b.height * k) / 2 - b.y * k); x.scale(k, k)
  x.fillStyle = TIERRA[1]; x.fill(new Path2D(d)); x.restore()
}

// La que sale al compartir la web
function portada(cv) {
  const x = prepara(cv, 2400, 1260)
  x.scale(2, 2); x.fillStyle = C.bosque; x.fillRect(0, 0, 1200, 630); mapa(x, 452, 75, .735)
  texto(x, 'República del Simcluster', 44, 112, { f: TITULAR, p: 400, s: 88, max: 1112, c: '#fff' })
  conBorde(x, 46, 160, 132, 88)
  ;['El 31 de diciembre', 'hay Gobierno.'].forEach((l, i) => texto(x, l, 46, 306 + i * 44, { s: 40, p: 700, c: '#fff' }))
  x.fillStyle = C.amarillo; x.fillRect(46, 384, 372, 92)
  texto(x, '¿Qué ministerio te toca?', 66, 442, { s: 36, max: 332 })
}

// La de una provincia, para los enlaces /p/44: su silueta, su nombre y un escaño vacío
function provincia(cv, id) {
  const x = prepara(cv, 1200, 630), punto = id === '51' || id === '52' // Ceuta y Melilla, más pequeñas
  x.fillStyle = C.bosque; x.fillRect(0, 0, 1200, 630)
  silueta(x, id, 700, punto ? 225 : 60, 440, punto ? 180 : 510)
  conBorde(x, 60, 60, 108, 72)
  texto(x, 'Congreso del Simcluster', 192, 108, { s: 36, c: '#fff' })
  texto(x, PROVINCIAS[id][0], 56, 270, { f: TITULAR, p: 400, s: 96, max: 620, c: C.amarillo })
  texto(x, 'Tu escaño está libre', 60, 330, { s: 46, p: 700, c: '#fff' })
  const { l, radio } = asientos(60), R = 180
  l.forEach((q, i) => { x.beginPath(); x.arc(248 + q.x * R, 568 + q.y * R, radio * R, 0, 7); x.fillStyle = i === 13 ? C.amarillo : '#ffffff40'; x.fill() })
}

// Dónde se guarda cada una y cómo se dibuja
export const LAMINAS = {
  'public/juego/og.png': portada,
  ...Object.fromEntries(Object.keys(PROVINCIAS).map(id => [`public/juego/og/${id}.png`, cv => provincia(cv, id)])),
}
