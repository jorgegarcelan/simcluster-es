// Next.js descarga las letras al compilar y las sirve desde la web, sin llamar a Google. En el CSS y en los dibujos se usan por su nombre
import { Chivo_Mono, Nothing_You_Could_Do, Special_Gothic, Special_Gothic_Expanded_One } from 'next/font/google'

const texto = Special_Gothic({ subsets: ['latin'], weight: 'variable', axes: ['wdth'], adjustFontFallback: false, variable: '--texto' })
const titular = Special_Gothic_Expanded_One({ subsets: ['latin'], weight: '400', adjustFontFallback: false, variable: '--titular' })
const mono = Chivo_Mono({ subsets: ['latin'], weight: '500', variable: '--mono' })
const firma = Nothing_You_Could_Do({ subsets: ['latin'], weight: '400', variable: '--firma' })

export const letras = [texto, titular, mono, firma].map(l => l.variable).join(' ')
