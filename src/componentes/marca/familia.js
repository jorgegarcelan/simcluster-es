// Buril entera, con sus pesos y su cursiva. Solo se pide aquí: el resto de la web lleva la negra recta, de src/lib/comun/letras
import local from 'next/font/local'

const lisa = local({ src: './letras/lisa.woff2', weight: '300 900', adjustFontFallback: false, preload: false })
const raya = local({ src: './letras/raya.woff2', weight: '300 900', adjustFontFallback: false, preload: false })
const billete = local({ src: './letras/billete.woff2', weight: '300 900', adjustFontFallback: false, preload: false })
const versal = local({ src: './letras/versal.woff2', weight: '300 900', adjustFontFallback: false, preload: false })
const hilo = local({ src: './letras/hilo.woff2', weight: '300 900', adjustFontFallback: false, preload: false })
const doble = local({ src: './letras/doble.woff2', weight: '300 900', adjustFontFallback: false, preload: false })
const perla = local({ src: './letras/perla.woff2', weight: '300 900', adjustFontFallback: false, preload: false })

export const FAMILIA = { lisa: lisa.className, raya: raya.className, billete: billete.className, versal: versal.className, hilo: hilo.className, doble: doble.className, perla: perla.className }
export const PESOS = [[300, 'Fina'], [400, 'Normal'], [500, 'Media'], [700, 'Negrita'], [900, 'Negra']]
