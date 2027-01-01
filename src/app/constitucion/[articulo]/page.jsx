// /constitucion/descanso: la Constitución, abierta por ese artículo. Es el enlace con el que se comparte, para que X diga cuál es
import { Constitucion } from '../../../componentes/constitucion/Constitucion.jsx'
import { resume, rutaDeArticulo } from '../../../componentes/constitucion/comparte.js'
import { ARTICULOS, enFrase } from '../../../lib/comun/constitucion.js'
import { cabeza } from '../../../lib/servidor/cabeza.js'
import { metadata } from '../page.jsx'

export const dynamicParams = false // los que no están en la Constitución no existen
export const generateStaticParams = () => ARTICULOS.map(x => ({ articulo: x.id }))

export async function generateMetadata({ params }) {
  const { articulo: id } = await params, nombre = enFrase(ARTICULOS.find(x => x.id === id)).replace('a', 'A')
  return { ...cabeza({ ruta: rutaDeArticulo(id), titulo: `${nombre} · Constitución de la República del Simcluster`, enX: nombre, dice: resume(id), imagen: metadata.openGraph.images[0] }), alternates: metadata.alternates } // para Google es la misma página
}

export default async function PaginaDeUnArticulo({ params }) { return <Constitucion abre={(await params).articulo} /> }
