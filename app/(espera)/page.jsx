import { Portada } from '../../componentes/espera/Portada.jsx'
import { cabeza } from '../../lib/espera/cabeza.js'

export const metadata = cabeza({
  ruta: '/',
  titulo: 'República del Simcluster',
  dice: 'Entras con X y tus tuits deciden tu cargo. En 2027, la gente te dará un ministerio.',
})

export const viewport = { themeColor: '#f1ecd9' } // --papel, como su barra

export default function Inicio() { return <Portada /> }
