import { Ruta } from '../../componentes/ruta/Ruta.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/hoja-de-ruta',
  titulo: 'Hoja de ruta · República del Simcluster',
  dice: 'Las etapas del país, del proceso constituyente a la bolsa, y lo que falta por decidir en cada una.',
  enX: 'Hoja de ruta de la República del Simcluster',
})

export default function PaginaDeLaRuta() { return <Ruta /> }
