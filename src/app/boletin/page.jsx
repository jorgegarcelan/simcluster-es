// El número de hoy, que sigue abierto
import { Boletin } from '../../componentes/boletin/Boletin.jsx'
import { lee } from '../../lib/servidor/boletin.js'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const dynamic = 'force-dynamic'
export const metadata = cabeza({
  ruta: '/boletin',
  titulo: 'Boletín Oficial · República del Simcluster',
  dice: 'Un número al día con lo que pasa en la República del Simcluster: quién llega, qué cargo lleva, qué se propone y qué embajadas se abren.',
  enX: 'Boletín Oficial de la República del Simcluster',
  diceEnX: 'Un número al día con lo que pasa en el país.',
})

export default async function PaginaDelBoletin() { return <Boletin {...await lee()} /> }
