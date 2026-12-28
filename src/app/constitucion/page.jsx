import { Constitucion } from '../../componentes/constitucion/Constitucion.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/constitucion',
  titulo: 'Constitución · República del Simcluster',
  dice: 'Nosotros, la gente del Simcluster. Los artículos que faltan los escribe quien gana su concurso.',
  enX: 'Constitución de la República del Simcluster',
})

export default function PaginaDeLaConstitucion() { return <Constitucion /> }
