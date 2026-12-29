// Lo que se admite en una idea y en un concurso. Lo mira la página mientras se escribe y lo vuelve a mirar el servidor
export const LARGO = { min: 15, max: 280 }
const ENLACE = /https?:|www\./i, SITIO = /[\w-]\.(com|es|org|net|io|dev|tech|app|ai|co|gg|xyz|ly|link|site)(?![\w-])/ // en minúsculas, para no confundirlo con un punto sin espacio detrás
// Los que no se ven o cambian el sentido de la escritura. Los que unen y pintan emojis se quedan, pero solo detrás de uno
const INVISIBLES = /(?<![\p{Extended_Pictographic}\p{Emoji_Modifier}\ufe0f])[\u200d\ufe0f]|(?![\u200d\ufe0f])\p{Default_Ignorable_Code_Point}/gu

export const cuenta = texto => [...texto].length
// Un solo párrafo, sin caracteres que no se vean. Se corta antes de nada, que con un texto enorme se eterniza
export const limpia = v => (typeof v === 'string' ? v : '').slice(0, 5000).replace(INVISIBLES, '').replace(/[\s\p{Cc}\u2800]+/gu, ' ').normalize('NFC').trim()
export function pega(texto, { min, max } = LARGO) { // qué le pasa, o nada si vale
  const n = cuenta(texto)
  if (n < min || !/\p{L}{2}/u.test(texto)) return min === LARGO.min ? 'Cuéntala con alguna palabra más.' : 'Pon algo más largo.'
  if (n > max) return `Sobran ${n - max} caracteres.`
  if (ENLACE.test(texto) || SITIO.test(texto)) return 'No se pueden poner enlaces.'
  if (/[@＠]/.test(texto)) return 'No se puede mencionar a nadie.'
}
// Para buscar sin que importen las tildes ni las mayúsculas
export const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
