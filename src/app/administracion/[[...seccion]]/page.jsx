// /administracion y sus secciones. A quien no tiene un rol le sale lo mismo que en una dirección que no existe, y con el mismo 404
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Panel } from '../../../componentes/administracion/Panel.jsx'
import { secciones } from '../../../lib/comun/equipo.js'
import { quien } from '../../../lib/servidor/equipo.js'
import { panel } from '../../../lib/servidor/galletas.js'

export const dynamic = 'force-dynamic'
const entra = cache(async () => quien(panel({ headers: await headers() })))
async function mira(params) {
  const yo = await entra(); if (!yo) notFound()
  const [ruta = '', n, ...mas] = (await params).seccion ?? [], seccion = secciones(yo.rol).flatMap(([, l]) => l).find(([r]) => r === ruta); if (!seccion || mas.length) notFound()
  if (n !== undefined && !(ruta === 'personas' && /^[1-9]\d{0,8}$/.test(n))) notFound() // la ficha de alguien va por su número, que no cambia de manos
  return { yo, ruta, n: n && +n, nombre: n ? `DNIA ${n}` : seccion[1] }
}

export async function generateMetadata({ params }) {
  const { ruta, nombre } = await mira(params)
  return { title: ruta ? `${nombre} · Administración` : 'Administración · República del Simcluster', robots: { index: false } }
}

export default async function Administracion({ params }) {
  const { yo, ruta, n } = await mira(params)
  return <Panel key={`${ruta}/${n}`} yo={yo} seccion={ruta} n={n} ahora={Date.now()} />
}
