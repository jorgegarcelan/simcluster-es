import { Gente } from '../../componentes/gente/Gente.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'
import { enOrden } from '../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
export const metadata = cabeza({
  ruta: '/gente',
  titulo: 'Gente · República del Simcluster',
  dice: 'Quién vive en la República del Simcluster, con su cargo, que sale de sus tuits y no lleva nadie más.',
  enX: 'La gente de la República del Simcluster',
  diceEnX: 'Cada persona lleva un cargo que sale de sus tuits. No hay dos iguales.',
})

export default async function PaginaDeLaGente() { return <Gente gente={await enOrden()} ahora={Date.now()} /> }
