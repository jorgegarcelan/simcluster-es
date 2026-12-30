// /provincias/28: la dirección lleva el código del INE, que no cambia aunque la provincia cambie de nombre
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Provincia } from '../../../componentes/provincias/Provincia.jsx'
import { GEO } from '../../../lib/comun/geo.js'
import { cartel, cuantos, enCartel, provincia } from '../../../lib/comun/provincia.js'
import { PROVINCIAS, rutaDe } from '../../../lib/comun/provincias.js'
import { cabeza } from '../../../lib/servidor/cabeza.js'
import { enOrden } from '../../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
const mira = cache(async p => { const todas = await enOrden(), ahora = Date.now(); return { p, gente: todas.filter(g => g.p === p), hay: cuantos(todas), total: todas.length, ahora } })

export async function generateMetadata({ params }) {
  const { p } = await params; if (!Object.hasOwn(GEO, p)) return {}
  const { gente, hay, ahora } = await mira(p), { n, derbi: d } = provincia(p, gente, hay, ahora), [largo, nombre] = PROVINCIAS[p], dice = enCartel(n, d)
  const enX = n ? `${nombre}: ${n === 1 ? 'una persona' : `${n} personas`}` : `En ${nombre} se busca a la primera persona`
  return cabeza({ ruta: rutaDe(p), titulo: `${nombre} (${largo}) · República del Simcluster`, dice: `Quién vive en ${nombre}, que es ${largo} en la República del Simcluster. ${dice}`, enX, diceEnX: dice, imagen: { url: cartel(p, n, d), alt: `${enX}. ${dice}` } })
}

export default async function PaginaDeUnaProvincia({ params }) {
  const { p } = await params; if (!Object.hasOwn(GEO, p)) notFound()
  return <Provincia key={p} {...await mira(p)} />
}
