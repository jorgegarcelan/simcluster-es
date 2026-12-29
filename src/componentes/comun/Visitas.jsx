'use client'
import { Analytics } from '@vercel/analytics/next'
import { usePathname } from 'next/navigation'
import { anonima, cual } from './visitas.js'

// Cuenta las visitas con Vercel Web Analytics, que no usa cookies. La página se le dice aparte de la dirección:
// si se deja que la saque sola, en las que no existen manda la dirección entera
export function Visitas() {
  const ruta = cual(usePathname())
  return <Analytics route={ruta} path={ruta} beforeSend={anonima} />
}
