// /administracion y sus secciones. A quien no tiene un rol le sale lo mismo que en una dirección que no existe, y con el mismo 404
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Panel } from '../../../componentes/administracion/Panel.jsx'
import { SECCIONES } from '../../../lib/comun/equipo.js'
import { quien } from '../../../lib/servidor/equipo.js'
import { panel } from '../../../lib/servidor/galletas.js'

export const dynamic = 'force-dynamic'
const entra = cache(async () => quien(panel({ headers: await headers() })))
async function mira(params) {
  const yo = await entra(); if (!yo) notFound()
  const ruta = ((await params).seccion ?? []).join('/'), seccion = SECCIONES.flatMap(([, l]) => l).find(([r]) => r === ruta); if (!seccion) notFound()
  return { yo, ruta, nombre: seccion[1] }
}

export async function generateMetadata({ params }) {
  const { ruta, nombre } = await mira(params)
  return { title: ruta ? `${nombre} · Administración` : 'Administración · República del Simcluster', robots: { index: false } }
}

export default async function Administracion({ params }) {
  const { yo, ruta } = await mira(params)
  return <Panel key={ruta} yo={yo} seccion={ruta} ahora={Date.now()} />
}
