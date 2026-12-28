// Lo que se admite en una idea y en un concurso. Lo mira la página mientras se escribe y lo vuelve a mirar el servidor
export const LARGO = { min: 15, max: 280 }
const ENLACE = /https?:|www\.|[\w-]\.(com|es|org|net|io|dev|tech|app|ai|co|gg|xyz|ly|link|site)(?![\w-])/i

export const cuenta = texto => [...texto].length
// Un solo párrafo, sin los caracteres que no se ven ni los que cambian el sentido de la escritura
export const limpia = v => (typeof v === 'string' ? v : '').normalize('NFC').replace(/[\s\p{Cc}]+/gu, ' ').replace(/[\u00ad\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').trim()
export function pega(texto, { min, max } = LARGO) { // qué le pasa, o nada si vale
  const n = cuenta(texto)
  if (n < min || !/\p{L}{3}/u.test(texto)) return min === LARGO.min ? 'Cuéntala con alguna palabra más.' : 'Pon algo más largo.'
  if (n > max) return `Sobran ${n - max} caracteres.`
  if (ENLACE.test(texto)) return 'No se pueden poner enlaces.'
  if (/[@＠]/.test(texto)) return 'No se puede mencionar a nadie.'
}
