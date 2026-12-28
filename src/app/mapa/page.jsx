import { Mapa } from '../../componentes/mapa/Mapa.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/mapa',
  titulo: 'Quién vive en cada provincia · República del Simcluster',
  dice: 'El mapa de la República del Simcluster, con la gente que ya tiene su DNIA.',
  enX: 'Quién vive en cada provincia de la República del Simcluster',
  diceEnX: 'El mapa, con la gente que ya tiene su DNIA.',
})

export default function PaginaDelMapa() { return <Mapa /> }
