// Next.js descarga las letras al compilar y las sirve desde la web, sin llamar a Google. En el CSS se usan con las variables --letra-…, y en los dibujos, por su nombre
// Las tres de los titulares son de Buril, que es nuestra: Special Gothic Expanded One con las curvas más cuadradas y, menos en la lisa, una raya abierta por dentro. Miden lo mismo que ella, así que se cambia una por otra sin mover nada
import { Chivo_Mono, Herr_Von_Muellerhoff, Libre_Caslon_Text, Manufacturing_Consent, Mrs_Saint_Delafield, Nothing_You_Could_Do, Pinyon_Script, Special_Gothic, Special_Gothic_Expanded_One } from 'next/font/google'
import local from 'next/font/local'

const texto = Special_Gothic({ subsets: ['latin'], weight: 'variable', axes: ['wdth'], adjustFontFallback: false, variable: '--f-texto' })
const titular = local({ src: '../../lib/comun/letras/raya.woff2', weight: '400', adjustFontFallback: false, declarations: [{ prop: 'font-family', value: 'Buril Raya' }], variable: '--f-titular' })
const versal = local({ src: '../../lib/comun/letras/versal.woff2', weight: '400', adjustFontFallback: false, declarations: [{ prop: 'font-family', value: 'Buril Versal' }], variable: '--f-versal' })
const lisa = local({ src: '../../lib/comun/letras/lisa.woff2', weight: '400', adjustFontFallback: false, declarations: [{ prop: 'font-family', value: 'Buril Lisa' }], variable: '--f-lisa' })
// La de antes. Solo la usa el dinero del taller, para no cambiar lo que ya ha presentado la gente
const antigua = Special_Gothic_Expanded_One({ subsets: ['latin'], weight: '400', adjustFontFallback: false, preload: false, variable: '--f-antigua' })
const mono = Chivo_Mono({ subsets: ['latin'], weight: '500', variable: '--f-mono' })
const lapiz = Nothing_You_Could_Do({ subsets: ['latin'], weight: '400', variable: '--f-lapiz' })
// Las de los documentos y las tres de las firmas. Solo salen en algunas páginas, así que se piden cuando hacen falta
const gotica = Manufacturing_Consent({ subsets: ['latin'], weight: '400', adjustFontFallback: false, preload: false, variable: '--f-gotica' })
const libro = Libre_Caslon_Text({ subsets: ['latin'], weight: '400', preload: false, variable: '--f-libro' })
const una = Pinyon_Script({ subsets: ['latin'], weight: '400', preload: false, variable: '--f-una' })
const dos = Mrs_Saint_Delafield({ subsets: ['latin'], weight: '400', preload: false, variable: '--f-dos' })
const tres = Herr_Von_Muellerhoff({ subsets: ['latin'], weight: '400', preload: false, variable: '--f-tres' })

export const letras = [texto, titular, versal, lisa, antigua, mono, lapiz, gotica, libro, una, dos, tres].map(l => l.variable).join(' ')
