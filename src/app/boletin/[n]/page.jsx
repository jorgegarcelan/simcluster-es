// /boletin/3: un número que ya ha salido. El de hoy también tiene la suya, para poder enlazarlo cuando deje de serlo
import { notFound } from 'next/navigation'
import { Boletin } from '../../../componentes/boletin/Boletin.jsx'
import { deLaRuta, fechaDe, rutaDelNumero } from '../../../lib/comun/boletin.js'
import { enLargo } from '../../../lib/comun/embajadas.js'
import { numero } from '../../../lib/comun/panel.js'
import { lee } from '../../../lib/servidor/boletin.js'
import { cabeza } from '../../../lib/servidor/cabeza.js'

export const dynamic = 'force-dynamic'
const cual = async params => deLaRuta((await params).n, numero(Date.now()))

export async function generateMetadata({ params }) {
  const n = await cual(params); if (!n) return {}
  return cabeza({ ruta: rutaDelNumero(n), titulo: `Boletín Oficial, número ${n} · República del Simcluster`, dice: `Lo que pasó en la República del Simcluster el ${enLargo(fechaDe(n))}.`, enX: `Boletín Oficial de la República del Simcluster, número ${n}`, diceEnX: `Lo que pasó en el país el ${enLargo(fechaDe(n))}.` })
}

export default async function PaginaDeUnNumero({ params }) {
  const n = await cual(params); if (!n) notFound()
  return <Boletin key={n} {...await lee(n)} />
}
