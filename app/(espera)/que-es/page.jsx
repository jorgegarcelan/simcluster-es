import { QueEs } from '../../../componentes/espera/QueEs.jsx'
import { cabeza } from '../../../lib/espera/cabeza.js'

export const metadata = cabeza({
  ruta: '/que-es',
  titulo: 'Qué es la República del Simcluster',
  dice: 'Un país ficticio que hace entre todos la gente de tech e IA de España en X. Cómo se entra, cómo se decide y qué se ve de ti.',
})

export default function PaginaDeQueEs() { return <QueEs /> }
