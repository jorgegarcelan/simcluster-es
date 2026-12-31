// Dibuja lo que no cambia de los documentos, con los colores de src/componentes/diseno/variables.css: las esquinas de la orla, la roseta de agua del papel, los hitos de la hoja de ruta y los signos del fondo.
// Los lados de la orla los traza Orla.jsx, a la medida de cada hoja. Se usa con «npm run orla»
import { readFileSync, writeFileSync } from 'node:fs'
const DISENO = new URL('../src/componentes/diseno/', import.meta.url), css = readFileSync(new URL('variables.css', DISENO), 'utf8'), color = n => new RegExp(`--${n}:(#\\w+)`).exec(css)[1]
const TAU = Math.PI * 2, VERDE = color('verde'), ROJO = color('rojo'), PAPEL = color('papel'), f = n => +n.toFixed(1)
const vuelta = (R, amp, k, giros, n = 701) => `M${Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * TAU * giros, r = R + amp * Math.cos(k * t / giros); return `${f(r * Math.cos(t))} ${f(r * Math.sin(t))}` }).join('L')}`
const guarda = (nombre, lado, d) => writeFileSync(new URL(`${nombre}.svg`, DISENO), `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="${-lado / 2} ${-lado / 2} ${lado} ${lado}">${d}</svg>`)
const linea = (d, color, ancho, mas = '') => `<path fill="none" stroke="${color}" stroke-width="${ancho}" ${mas} d="${d}"/>`
// En las esquinas de arriba, el menos; en las de abajo, el más
for (const [nombre, signo] of [['menos', 'M-9 0H9'], ['mas', 'M-9 0H9M0 -9V9']])
  guarda(`esquina-${nombre}`, 150, `<circle r="69" fill="${PAPEL}"/>${linea(vuelta(56, 12, 37, 5), VERDE, .9)}${linea(vuelta(36, 13, 23, 4), ROJO, .9)}<circle r="21" fill="${ROJO}"/><circle r="17.5" fill="none" stroke="${PAPEL}" stroke-width="1.2"/>${linea(signo, PAPEL, 5)}`)
guarda('roseta', 1000, `<g stroke-opacity=".17">${linea(vuelta(390, 100, 41, 6, 1801), VERDE, 1.3)}${linea(vuelta(235, 92, 29, 5, 1401), ROJO, 1.3)}${linea(vuelta(105, 52, 17, 4, 901), VERDE, 1.3)}</g>`)
// Los hitos: el centro lleno, de rojo, si es de ahora, y de verde si ya ha pasado; hueco si falta. El número lo pone la página
for (const [nombre, centro, fuerza] of [['ahora', ROJO, 1], ['hecho', VERDE, 1], ['falta', PAPEL, .55]])
  guarda(`hito-${nombre}`, 240, `<circle r="112" fill="${PAPEL}"/><g stroke-opacity="${fuerza}">${linea(vuelta(92, 19, 47, 6, 1201), VERDE, 1)}${linea(vuelta(66, 14, 31, 5, 901), nombre === 'ahora' ? ROJO : VERDE, 1)}</g><circle r="53" fill="${centro}"${nombre === 'falta' ? ` stroke="${VERDE}" stroke-width="2"` : ''}/>`)
// La trenza que une los hitos. Mide justo una onda, para poder repetirla
const hebra = (i, lado) => `M${Array.from({ length: 31 }, (_, j) => { const a = j / 30 * TAU; return `${f(20 + lado * (11 + 4.4 * Math.cos(a)) * Math.sin(a + i / 7 * Math.PI))} ${j * 2}` }).join('L')}`
writeFileSync(new URL('trenza.svg', DISENO), `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="60">${Array.from({ length: 7 }, (_, i) => linea(hebra(i, 1) + hebra(i, -1), VERDE, .8)).join('')}</svg>`)
// El fondo: los dos signos de la bandera en una cuadrícula, muy tenues. En unas zonas crece el más, en otras el menos, y entre medias no hay nada. Da la vuelta por los cuatro lados, y por eso se puede repetir
{
  const LADO = 1080, CELDA = 15, N = LADO / CELDA, tonos = Array.from({ length: 5 }, () => '')
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = i / N * TAU, b = j / N * TAU, onda = Math.sin(a + 1.6 * Math.sin(b + .4)) * .6 + Math.sin(2 * b - a + 1.2 * Math.sin(a)) * .4, n = Math.floor((Math.abs(onda) - .38) / .13); if (n < 0) continue
    const x = (i + .5) * CELDA, y = (j + .5) * CELDA, r = 1.5 + Math.min(n, 4) * .35; tonos[Math.min(n, 4)] += `M${f(x - r)} ${y}h${f(2 * r)}${onda > 0 ? `M${x} ${f(y - r)}v${f(2 * r)}` : ''}`
  }
  writeFileSync(new URL('signos.svg', DISENO), `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO}" height="${LADO}">${tonos.map((d, n) => linea(d, PAPEL, 1, `stroke-opacity="${(.05 + n * .025).toFixed(3)}"`)).join('')}</svg>`)
}
