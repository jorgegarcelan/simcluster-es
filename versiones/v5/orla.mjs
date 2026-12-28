// Dibuja lo que no cambia de los documentos: las esquinas de la orla y la roseta de agua del papel. Los lados los traza Orla.jsx, a la medida de cada hoja
// node versiones/v5/orla.mjs
import { writeFileSync } from 'node:fs'
const TAU = Math.PI * 2, VERDE = '#0b5a3c', ROJO = '#b81c2c', PAPEL = '#f1ecd9', f = n => +n.toFixed(1)
const vuelta = (R, amp, k, giros, n = 701) => `M${Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * TAU * giros, r = R + amp * Math.cos(k * t / giros); return `${f(r * Math.cos(t))} ${f(r * Math.sin(t))}` }).join('L')}`
const guarda = (nombre, lado, d) => writeFileSync(new URL(`./${nombre}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="${-lado / 2} ${-lado / 2} ${lado} ${lado}">${d}</svg>`)
const linea = (d, color, ancho, mas = '') => `<path fill="none" stroke="${color}" stroke-width="${ancho}" ${mas} d="${d}"/>`
// En las esquinas de arriba, el menos; en las de abajo, el más
for (const [nombre, signo] of [['menos', 'M-9 0H9'], ['mas', 'M-9 0H9M0 -9V9']])
  guarda(`esquina-${nombre}`, 150, `<circle r="69" fill="${PAPEL}"/>${linea(vuelta(56, 12, 37, 5), VERDE, .9)}${linea(vuelta(36, 13, 23, 4), ROJO, .9)}<circle r="21" fill="${ROJO}"/><circle r="17.5" fill="none" stroke="${PAPEL}" stroke-width="1.2"/>${linea(signo, PAPEL, 5)}`)
guarda('roseta', 1000, `<g stroke-opacity=".17">${linea(vuelta(390, 100, 41, 6, 1801), VERDE, 1.3)}${linea(vuelta(235, 92, 29, 5, 1401), ROJO, 1.3)}${linea(vuelta(105, 52, 17, 4, 901), VERDE, 1.3)}</g>`)
