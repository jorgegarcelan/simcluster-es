// /u/arroba-código: el pasaporte de esa persona y su tarjeta para X. Con la arroba sola no se llega: hace falta el código del enlace.
// Se hace en cada visita, sin guardar nada: si alguien cambia de cargo y lo publica, X tiene que ver el nuevo
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { Perfil } from '../../../componentes/perfil/Perfil.jsx'
import { cabezaDe } from '../../../lib/servidor/cabeza.js'
import { compartida } from '../../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
const busca = cache(async params => compartida((await params).u))

export async function generateMetadata({ params }) {
  const g = await busca(params)
  return g ? cabezaDe(g) : {}
}

export default async function Persona({ params }) {
  const g = await busca(params); if (!g) redirect('/')
  return <Perfil ajena={g} />
}
