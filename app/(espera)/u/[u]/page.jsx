// /u/arroba-código: el DNIA de esa persona y su tarjeta para X. Con la arroba sola no se llega: hace falta el código del enlace.
// Se hace en cada visita, sin guardar nada: si alguien cambia de cargo y lo publica, X tiene que ver el nuevo
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { Portada } from '../../../../componentes/espera/Portada.jsx'
import { cabezaDe } from '../../../../lib/espera/cabeza.js'
import { compartida } from '../../../../lib/espera/lista.js'

export const dynamic = 'force-dynamic'
export const viewport = { themeColor: '#f1ecd9' } // --papel, como su barra
const busca = cache(async params => compartida((await params).u))

export async function generateMetadata({ params }) {
  const g = await busca(params)
  return g ? cabezaDe(g) : {}
}

export default async function Persona({ params }) {
  const g = await busca(params); if (!g) redirect('/')
  return <Portada ajena={g} />
}
