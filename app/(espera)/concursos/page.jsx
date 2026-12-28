import { Concursos } from '../../../componentes/espera/Concursos.jsx'
import { cabeza } from '../../../lib/espera/cabeza.js'

export const metadata = cabeza({
  ruta: '/concursos',
  titulo: 'Concursos · República del Simcluster',
  dice: 'Lo que le falta a la República del Simcluster lo propone y lo vota su gente. Lo que gana se usa.',
  enX: 'Concursos de la República del Simcluster',
  diceEnX: 'Entra con X para presentarte o votar. Lo que gana se usa.',
})

export default function PaginaDeConcursos() { return <Concursos /> }
