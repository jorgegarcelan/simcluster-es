// El número de hoy, que sigue abierto
import { Boletin } from '../../componentes/boletin/Boletin.jsx'
import { imagenDelNumero } from '../../lib/comun/boletin.js'
import { numero } from '../../lib/comun/panel.js'
import { lee } from '../../lib/servidor/boletin.js'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const dynamic = 'force-dynamic'
export const generateMetadata = () => cabeza({
  ruta: '/boletin',
  titulo: 'BOS, Boletín Oficial del Simcluster',
  dice: 'Un número al día con lo que pasa en la República del Simcluster: quién llega, qué cargo lleva, qué se propone y qué embajadas se abren.',
  diceEnX: 'Un número al día con lo que pasa en el país.',
  imagen: imagenDelNumero(numero(Date.now())),
})

export default async function PaginaDelBoletin() { return <Boletin {...await lee()} /> }
