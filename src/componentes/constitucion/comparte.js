// Lo que se cuenta en X de un artículo, y su dirección. X no manda lo que va detrás de una #, así que cada uno tiene la suya: /constitucion/descanso
import { enFrase } from '../../lib/comun/constitucion.js'
import { pesa } from '../../lib/comun/ideas.js'
import { enX } from '../../lib/comun/panel.js'
import { estaPorEscribir, TEXTOS } from './articulos.jsx'

const CABEN = 280 - 23 // lo que deja el enlace, que X cuenta siempre por 23
export const rutaDeArticulo = id => `/constitucion/${id}`
// Su primer apartado de los que caben enteros: una ley a medias no se cita. Los que llevan un enlace dentro no son un texto, y se saltan
const cita = (id, caben) => TEXTOS[id].dice.find(d => typeof d === 'string' && pesa(d) <= caben)
const SIN = { concurso: 'no lo escribe un comité: sale de un concurso.', falta: 'sigue a lápiz. Lo tiene que escribir la gente.' }
const como = id => TEXTOS[id].concurso ? 'concurso' : estaPorEscribir(TEXTOS[id]) ? 'falta' : null

// x: el artículo, como sale en ARTICULOS
export function comparte(x) {
  const q = como(x.id); if (q) return enX(`En la Constitución del Simcluster, el ${enFrase(x)}, ${SIN[q]}`, rutaDeArticulo(x.id))
  const dice = `Esto no lo digo yo, lo dice la Constitución del Simcluster. ${enFrase(x).replace('a', 'A')}:`
  return enX(`${dice}\n\n«${cita(x.id, CABEN - pesa(`${dice}\n\n«»\n\n`))}»`, rutaDeArticulo(x.id))
}
// Lo que dice en Google y en la tarjeta de X
export const resume = id => como(id) ? `Este artículo ${SIN[como(id)]}` : cita(id, CABEN)
