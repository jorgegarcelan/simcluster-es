// /postales/id: una postal, para quien tenga su enlace. Quien la mandó o la recibió puede publicarla o romperla
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Una } from '../../../componentes/postales/Una.jsx'
import { sitio } from '../../../lib/comun/embajadas.js'
import { enPalabras, rutaDePostal } from '../../../lib/comun/postales.js'
import { cabeza } from '../../../lib/servidor/cabeza.js'
import { una } from '../../../lib/servidor/postales.js'

export const dynamic = 'force-dynamic'
const busca = cache(async params => una((await params).id))

export async function generateMetadata({ params }) {
  const d = await busca(params); if (!d) return {}
  const titulo = `Una postal de ${sitio(d.p, d.e)}`
  return { ...cabeza({ ruta: rutaDePostal(d.id), titulo: `${titulo} · República del Simcluster`, dice: 'Se mandan desde donde vive cada cual, y llegan al buzón.', enX: titulo, imagen: { url: `${rutaDePostal(d.id)}/postal.png`, alt: enPalabras(d) } }), robots: { index: false } }
}

export default async function PaginaDeUnaPostal({ params }) {
  const d = await busca(params); if (!d) notFound()
  return <Una d={d} />
}
