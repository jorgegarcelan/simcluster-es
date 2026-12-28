import { Ruta } from '../../../componentes/espera/Ruta.jsx'
import { cabeza } from '../../../lib/espera/cabeza.js'

export const metadata = cabeza({
  ruta: '/hoja-de-ruta',
  titulo: 'Hoja de ruta · República del Simcluster',
  dice: 'Las siete etapas del país, del proceso constituyente a la población simulada, y lo que falta por decidir en cada una.',
  enX: 'Hoja de ruta de la República del Simcluster',
})

export default function PaginaDeLaRuta() { return <Ruta /> }
