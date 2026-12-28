// La gótica de «We the People», la Caslon con la que se imprimió y tres letras para las firmas
import { Herr_Von_Muellerhoff, Libre_Caslon_Text, Manufacturing_Consent, Mrs_Saint_Delafield, Pinyon_Script } from 'next/font/google'

const gotica = Manufacturing_Consent({ subsets: ['latin'], weight: '400', adjustFontFallback: false, variable: '--gotica' })
const caslon = Libre_Caslon_Text({ subsets: ['latin'], weight: '400', variable: '--caslon' })
const una = Pinyon_Script({ subsets: ['latin'], weight: '400', preload: false, variable: '--una' })
const dos = Mrs_Saint_Delafield({ subsets: ['latin'], weight: '400', preload: false, variable: '--dos' })
const tres = Herr_Von_Muellerhoff({ subsets: ['latin'], weight: '400', preload: false, variable: '--tres' })

export const antiguas = [gotica, caslon, una, dos, tres].map(l => l.variable).join(' ')
