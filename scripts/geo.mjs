// Convierte la geometría de provincias de Escaño Abierto (IGN vía es-atlas) en src/lib/comun/geo.js:
// añade a cada provincia un punto para el rótulo y un color que no repite el de sus vecinas.
import { readFileSync, writeFileSync } from 'node:fs'
const src = process.argv[2] ?? '../escano-abierto/data/elecciones/geo-provincias.json'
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

const P = {}
for (const [id, { n, d: trazo, c: centro }] of Object.entries(g.provincias)) {
  // Ceuta y Melilla no tienen contorno a esta escala: van como un círculo.
  const d = trazo || `M${centro[0] - 7} ${centro[1]}` + Array.from({ length: 23 }, (_, i) => { const a = Math.PI - (i + 1) * Math.PI / 12; return `L${(centro[0] + 7 * Math.cos(a)).toFixed(1)} ${(centro[1] - 7 * Math.sin(a)).toFixed(1)}` }).join('') + 'z'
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
writeFileSync('src/lib/comun/geo.js', `// Generado por scripts/geo.mjs. Límites: IGN (CC BY 4.0) vía es-atlas.\nexport const ANCHO = ${g.ancho}, ALTO = ${g.alto}, CANARIAS = ${JSON.stringify(g.canarias)}\nexport const GEO = ${JSON.stringify(out).replaceAll('},"', '},\n"')}\n`)
for (const id of Object.keys(out)) console.log(id, P[id].n, P[id].x, P[id].y, 'w', P[id].w, 'c', P[id].c)
