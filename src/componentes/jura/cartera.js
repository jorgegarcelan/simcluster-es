// La tapa de la cartera, para Piel: el escudo, el nombre del país y el cargo en oro. Se abre hacia arriba, así que no dobla por la izquierda
import { mide } from '../diseno/mide.js'
import { doraEscudo, letra } from '../diseno/piel.js'

// El cargo, en las líneas en las que salga más grande: { l, c }, con el cuerpo en milésimas del ancho de la tapa
const ANCHO = 800, ALTO = 290, TOPE = 104, LINEAS = 4
export function parte(cargo) {
  const p = cargo.split(' '), formas = []
  const sigue = (i, l) => { if (i === p.length) return formas.push(l); if (l.length < LINEAS) for (let j = i + 1; j <= p.length; j++) sigue(j, [...l, p.slice(i, j).join(' ')]) }
  sigue(0, []); return formas.map(l => ({ l, c: Math.min(TOPE, ANCHO / Math.max(...l.map(mide)), ALTO / l.length) })).reduce((a, b) => b.c > a.c + .5 ? b : a)
}
// Sin cargo, la que hay antes de grabarlo
export const cartera = cargo => ({ letras: ['--letra-titular', '--letra-lisa'], fino: 1.3, hierros(x, alto) {
  x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.lineWidth = 5; x.beginPath(); x.roundRect(44, 44, 912, alto - 88, 20); x.stroke(); x.lineWidth = 2; x.beginPath(); x.roundRect(60, 60, 880, alto - 120, 12); x.stroke()
  doraEscudo(x, 500, cargo ? 164 : alto / 2 - 40, cargo ? .9 : 1.9)
  x.letterSpacing = '-1px'; x.font = `34px ${letra('--letra-lisa')}`; x.fillText('República del Simcluster', 500, alto - 92)
  if (cargo) { const { l, c } = parte(cargo); x.font = `${c}px ${letra('--letra-titular')}`; l.forEach((t, i) => x.fillText(t, 500, alto / 2 + 72 + (i - (l.length - 1) / 2) * c * 1.02)) }
} })
export const LISA = cartera()
