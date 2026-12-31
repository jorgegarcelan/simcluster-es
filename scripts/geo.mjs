// Convierte la geometría de provincias de Escaño Abierto (IGN vía es-atlas) en src/lib/comun/geo.js:
// añade a cada provincia un punto para el rótulo y un color que no repite el de sus vecinas.
// Ceuta y Melilla no tienen contorno a esa escala: el suyo sale de juntar las secciones censales del INE.
//   node scripts/geo.mjs geo-provincias.json SECC_CE_20230101
// El segundo es el .shp de https://www.ine.es/prodyser/cartografia/seccionado_2023.zip, sin la extensión.
import { readFileSync, writeFileSync } from 'node:fs'
const src = process.argv[2] ?? '../escano-abierto/data/elecciones/geo-provincias.json'
const secciones = process.argv[3] ?? '../seccionado_2023/SECC_CE_20230101'
const g = JSON.parse(readFileSync(src, 'utf8'))

function rings(d) {
  const out = []; let x = 0, y = 0, ring
  for (const [, cmd, args] of d.matchAll(/([MmLlHhVvZz])([^MmLlHhVvZz]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+/g) ?? []).map(Number)
    if (/z/i.test(cmd)) { [x, y] = ring[0]; continue }
    for (let i = 0, first = true; i < n.length; first = false) {
      const c = /m/i.test(cmd) && !first ? (cmd === 'M' ? 'L' : 'l') : cmd
      if (/h/i.test(c)) x = c === 'H' ? n[i++] : x + n[i++]
      else if (/v/i.test(c)) y = c === 'V' ? n[i++] : y + n[i++]
      else { const a = n[i++], b = n[i++]; const abs = c === c.toUpperCase(); x = abs ? a : x + a; y = abs ? b : y + b }
      if (/m/i.test(c)) out.push(ring = [[x, y]]); else ring.push([x, y])
    }
  }
  return out
}
const area = r => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y }, 0) / 2)
const inside = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [p, q] = r[j]; if ((b > y) !== (q > y) && x < (p - a) * (y - b) / (q - b) + a) c = !c } return c }
const dist = (r, x, y) => { let m = 1e9; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[j], [p, q] = r[i]; const dx = p - a, dy = q - b; const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a - t * dx, (y - b - t * dy) * 1.8)) } return m }

// El contorno de un municipio, en metros: los lados de sus secciones que no comparten dos
const CIUDADES = { 51: '51001', 52: '52001' }
const [dbf, shx, shp] = ['dbf', 'shx', 'shp'].map(e => readFileSync(`${secciones}.${e}`))
function contorno(municipio) {
  const cabecera = dbf.readUInt16LE(8), fila = dbf.readUInt16LE(10), lados = new Set()
  let campo = 1, donde = 32
  for (; dbf.toString('latin1', donde, donde + 11).split('\0')[0] !== 'CUMUN'; donde += 32) campo += dbf[donde + 16]
  for (let k = 0; k < dbf.readUInt32LE(4); k++) {
    const celda = cabecera + k * fila + campo
    if (dbf.toString('latin1', celda, celda + 5) !== municipio) continue
    const r = shx.readInt32BE(100 + 8 * k) * 2 + 8, partes = shp.readInt32LE(r + 36), puntos = shp.readInt32LE(r + 40), desde = r + 44 + 4 * partes
    const punto = i => `${shp.readDoubleLE(desde + 16 * i).toFixed(2)},${shp.readDoubleLE(desde + 16 * i + 8).toFixed(2)}`
    for (let p = 0; p < partes; p++) for (let i = shp.readInt32LE(r + 44 + 4 * p), fin = p + 1 < partes ? shp.readInt32LE(r + 48 + 4 * p) : puntos; i < fin - 1; i++) {
      const a = punto(i), b = punto(i + 1)
      if (a !== b && !lados.delete(`${b} ${a}`)) lados.add(`${a} ${b}`)
    }
  }
  // De un punto puede salir más de uno, donde el contorno se toca a sí mismo
  const salen = Map.groupBy([...lados].map(l => l.split(' ')), ([a]) => a), anillo = []
  for (let a = salen.keys().next().value; salen.get(a)?.length;) { anillo.push(a.split(',').map(Number)); a = salen.get(a).pop()[1] }
  if (anillo.length !== lados.size) throw new Error(`El contorno de ${municipio} no es de una pieza`)
  return anillo
}
// Quita lo que mide menos de `ancho` metros de lado a lado, como un muelle, que con el contorno a rayas es un borrón. El dique de Melilla, que es más ancho, se queda
function sinPelos(r, ancho, largo = 2500) {
  const out = []
  for (let i = 0; i < r.length; i++) {
    out.push(r[i])
    let camino = 0, hasta = 0
    for (let j = i + 1; j < r.length && camino < largo; j++) {
      camino += Math.hypot(r[j][0] - r[j - 1][0], r[j][1] - r[j - 1][1])
      const cuello = Math.hypot(r[j][0] - r[i][0], r[j][1] - r[i][1])
      if (cuello < ancho && camino > 3 * cuello && 2 * area(r.slice(i, j + 1)) / camino < ancho) hasta = j
    }
    if (hasta) i = hasta - 1
  }
  return out
}
// Deja los puntos que se separan más de `margen` de la recta entre sus vecinos
function simplifica(l, margen) {
  const [a, b] = [l[0], l.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1
  let lejos = 0, m = 0
  for (let i = 1; i < l.length - 1; i++) { const t = Math.max(0, Math.min(1, ((l[i][0] - a[0]) * dx + (l[i][1] - a[1]) * dy) / q)), d = Math.hypot(l[i][0] - a[0] - t * dx, l[i][1] - a[1] - t * dy); if (d > lejos) [lejos, m] = [d, i] }
  return lejos > margen ? [...simplifica(l.slice(0, m + 1), margen).slice(0, -1), ...simplifica(l.slice(m), margen)] : [a, b]
}
// A su escala medirían 7 y 5, y no se verían ni se podrían pulsar: van más grandes, con el centro en su sitio
const LADO = 22
function ciudad(id, [cx, cy]) {
  const r = sinPelos(contorno(CIUDADES[id]), 80), mitad = r.length >> 1, l = [...simplifica(r.slice(0, mitad + 1), 40).slice(0, -1), ...simplifica([...r.slice(mitad), r[0]], 40).slice(0, -1)]
  const xs = l.map(p => p[0]), ys = l.map(p => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], k = LADO / Math.max(x1 - x0, y1 - y0)
  return `M${l.map(([x, y]) => `${(cx + (x - (x0 + x1) / 2) * k).toFixed(2)} ${(cy - (y - (y0 + y1) / 2) * k).toFixed(2)}`).join('L')}z`
}

const P = {}
for (const [id, { n, d: trazo, c: centro }] of Object.entries(g.provincias)) {
  const d = trazo || ciudad(id, centro)
  const rs = rings(d), main = rs.reduce((a, b) => area(b) > area(a) ? b : a)
  const xs = main.map(p => p[0]), ys = main.map(p => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  let best = [0, 0, -1]
  for (let i = 1; i < 40; i++) for (let j = 1; j < 40; j++) {
    const x = x0 + (x1 - x0) * i / 40, y = y0 + (y1 - y0) * j / 40
    if (inside(main, x, y)) { const q = dist(main, x, y); if (q > best[2]) best = [x, y, q] }
  }
  P[id] = { n, d, x: +best[0].toFixed(1), y: +best[1].toFixed(1), w: Math.round(x1 - x0), pts: new Set(rs.flat().map(([a, b]) => `${Math.round(a)},${Math.round(b)}`)) }
}
const ids = Object.keys(P).sort((a, b) => P[b].pts.size - P[a].pts.size)
for (const id of ids) {
  const used = new Set(ids.filter(o => o !== id && P[o].c !== undefined && [...P[id].pts].filter(p => P[o].pts.has(p)).length > 3).map(o => P[o].c))
  P[id].c = [0, 1, 2, 3, 4].find(c => !used.has(c))
}
const out = Object.fromEntries(Object.keys(P).sort().map(id => { const { n, d, x, y, c } = P[id]; return [id, { n, x, y, c, d }] }))
writeFileSync('src/lib/comun/geo.js', `// Generado por scripts/geo.mjs. Límites: IGN (CC BY 4.0) vía es-atlas. Ceuta y Melilla: elaboración propia con datos del INE, www.ine.es (CC BY 4.0).\nexport const ANCHO = ${g.ancho}, ALTO = ${g.alto}, CANARIAS = ${JSON.stringify(g.canarias)}\nexport const GEO = ${JSON.stringify(out).replaceAll('},"', '},\n"')}\n`)
for (const id of Object.keys(out)) console.log(id, P[id].n, P[id].x, P[id].y, 'w', P[id].w, 'c', P[id].c)
