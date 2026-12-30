import { Panel } from '../../componentes/panel/Panel.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/panel',
  titulo: 'Estado de la República del Simcluster',
  dice: 'Cómo va el país: cuánta gente hay, el paro, el PIB, el mapa por provincias y qué puedes hacer tú para moverlo.',
  enX: 'Estado de la República del Simcluster',
  diceEnX: 'Cuánta gente hay, el paro, el PIB y qué puedes hacer tú para moverlo.',
})

export default function PaginaDelPanel() { return <Panel /> }
