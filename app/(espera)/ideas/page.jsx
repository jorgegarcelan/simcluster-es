import { Ideas } from '../../../componentes/espera/Ideas.jsx'
import { cabeza } from '../../../lib/espera/cabeza.js'

export const metadata = cabeza({
  ruta: '/ideas',
  titulo: 'Ideas para el país · República del Simcluster',
  dice: 'Lo que propone la gente de la República del Simcluster. Entra con X para dar la tuya o firmar la de otra persona.',
  enX: 'Ideas para la República del Simcluster',
  diceEnX: 'Entra con X para dar la tuya o firmar la de otra persona.',
})

export default function PaginaDeIdeas() { return <Ideas /> }
