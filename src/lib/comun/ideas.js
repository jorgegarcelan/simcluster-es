// Cómo se cuenta una idea en X y a dónde lleva su enlace. Lo que se admite en una idea está en textoDeIdea.js
import { ARTICULOS, enFrase, NUEVO } from './constitucion.js'
import { enX, num } from './panel.js'

// La página de las ideas, abierta por esa. X no manda lo que va detrás de una #, así que va en la dirección
export const rutaDeIdea = id => `/ideas/${id}`

// Lo que ocupa en X, donde caben 280: un enlace cuenta siempre como 23, y los emojis, los puntos suspensivos y otras escrituras, como dos
const CABEN = 280, ENLACE = 23, letras = new Intl.Segmenter('es')
export const pesa = t => [...t].reduce((n, c) => n + (/[\0-\u10ff\u2000-\u200d\u2010-\u201f\u2032-\u2037]/.test(c) ? 1 : 2), 0)
// Una idea en lo que quepa. Se corta entre dos palabras y nunca por dentro de una: de «malo.comunidad» saldría un enlace que la web no deja poner
// Si es todo una palabra se corta por donde toque, sin partir un emoji ni dejar un punto con algo detrás
export function corta(t, caben) {
  if (pesa(t) <= caben) return t
  let si = '', n = 2; for (const { segment: s } of letras.segment(t)) { n += pesa(s); if (n > caben) { if (s !== ' ') si = si.includes(' ') ? si.slice(0, si.lastIndexOf(' ')) : si.replace(/\..*/, ''); break } si += s }
  return `${si.replace(/[\s,;:.¿¡(«“]+$/, '')}…`
}

// Lo que se escribe en X. Quien pulsa lo puede cambiar antes de publicarlo. De quién es la idea no se dice: si cada firma lo mencionara, le llegaría un aviso por cada una
const aCual = ({ articulo }) => { const x = ARTICULOS.find(x => x.id === articulo); return x ? `, ${enFrase(x)}` : '' }
const propia = i => i.articulo === NUEVO ? 'A la Constitución del Simcluster le falta un artículo. Lo he escrito yo y busco firmas:'
  : i.articulo ? `Quiero cambiar la Constitución del Simcluster${aCual(i)}. No es nada personal. Busco firmas:`
  : `He propuesto esto en la República del Simcluster${i.firmas ? ` y ya lo ${i.firmas === 1 ? 've normal una persona' : `ven normal ${num(i.firmas)} personas`}. Busco más:` : '. De momento solo me convence a mí. Busco firmas:'}`
const firmada = i => `${i.articulo === NUEVO ? 'He firmado para que la Constitución del Simcluster tenga un artículo más' : i.articulo ? `He firmado para cambiar la Constitución del Simcluster${aCual(i)}` : 'He firmado esto en la República del Simcluster'}. La idea no es mía, pero ${i.firmas > 1 ? `una de las ${num(i.firmas)} firmas` : 'la primera firma'} sí:`
// i: la idea, como la da /api/ideas a quien la ha propuesto o la ha firmado. Las comillas que lleve dentro pasan a ser las de dentro
export function cuentaIdea(i) {
  const dice = i.mia ? propia(i) : firmada(i), t = i.texto.replaceAll('«', '“').replaceAll('»', '”')
  return enX(`${dice}\n\n«${corta(t, CABEN - ENLACE - pesa(`${dice}\n\n«»\n\n`))}»`, rutaDeIdea(i.id))
}
