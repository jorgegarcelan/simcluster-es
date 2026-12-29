// /embajadas/ch: la dirección lleva el código del país, que no cambia aunque la embajada cambie de nombre. La de un país que existe y donde aún no hay nadie dice cómo se abre
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'
import { Embajada } from '../../../componentes/embajadas/Embajada.jsx'
import { deRuta, embajada, enLargo, ruta } from '../../../lib/comun/embajadas.js'
import { cabeza } from '../../../lib/servidor/cabeza.js'
import { embajadas } from '../../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
const busca = cache(async e => (await embajadas(e))[0] ?? null)

export async function generateMetadata({ params }) {
  const e = deRuta((await params).pais), x = e && await busca(e); if (!e) return {}
  const titulo = `Embajada en ${embajada(e)} · República del Simcluster`
  if (!x) return { ...cabeza({ ruta: ruta(e), titulo, dice: 'Todavía no está abierta. La abre la primera persona que diga que vive allí.', enX: `La embajada de la República en ${embajada(e)} está sin abrir` }), robots: { index: false } }
  const placa = `Embajada de la República en ${embajada(e)}, n.º ${x.n}`
  return cabeza({ ruta: ruta(e), titulo, dice: `${placa}. Abierta el ${enLargo(x.t)}.`, enX: placa, diceEnX: `Abierta el ${enLargo(x.t)} por la gente de la República del Simcluster.`, imagen: { url: `${ruta(e)}/placa.png?v=${x.n}`, alt: `Placa de la embajada: ${placa}, abierta el ${enLargo(x.t)}` } })
}

export default async function PaginaDeUnaEmbajada({ params }) {
  const { pais } = await params, e = deRuta(pais); if (!e) notFound(); if (pais !== pais.toLowerCase()) redirect(ruta(e))
  return <Embajada key={e} e={e} x={await busca(e)} />
}
