import { Embajadas } from '../../componentes/embajadas/Embajadas.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'
import { embajadas } from '../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
export const metadata = cabeza({
  ruta: '/embajadas',
  titulo: 'Embajadas · República del Simcluster',
  dice: 'Las embajadas que ha abierto la gente de la República del Simcluster que vive fuera de España, por orden.',
  enX: 'Las embajadas de la República del Simcluster',
  diceEnX: 'La de cada país la abre la primera persona que dice que vive allí.',
})

export default async function PaginaDeLasEmbajadas() { return <Embajadas l={await embajadas()} /> }
