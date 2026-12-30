import { Constitucion } from '../../componentes/constitucion/Constitucion.jsx'
import { ARTICULOS } from '../../lib/comun/constitucion.js'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/constitucion',
  titulo: 'Constitución · República del Simcluster',
  dice: 'Nosotros, la gente del Simcluster. Se lee, se enmienda y se vota lo que falta.',
  enX: 'Constitución de la República del Simcluster',
  imagen: { url: `/constitucion/tapa.png?v=${ARTICULOS.length}`, alt: `La Constitución, encuadernada en piel. Tiene ${ARTICULOS.length} artículos.` },
})

export default function PaginaDeLaConstitucion() { return <Constitucion /> }
