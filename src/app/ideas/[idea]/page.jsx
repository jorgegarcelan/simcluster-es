// /ideas/a1b2c3…: la página de las ideas, abierta por una. Es el enlace del post con el que se cuenta, para que X enseñe esa y quien llegue la pueda firmar. Si ya no está, es la de siempre
import { Ideas } from '../../../componentes/ideas/Ideas.jsx'
import { aQueVa } from '../../../lib/comun/constitucion.js'
import { corta, rutaDeIdea } from '../../../lib/comun/ideas.js'
import { cabeza, siLlega } from '../../../lib/servidor/cabeza.js'
import { laDeX } from '../../../lib/servidor/ideas.js'
import { metadata as laDeSiempre } from '../page.jsx'

export const dynamic = 'force-dynamic'

// No dice de quién es ni cuántas firmas lleva: lo que X ha guardado no se puede corregir
export async function generateMetadata({ params }) {
  const { idea } = await params, i = await siLlega(() => laDeX(idea)); if (!i) return laDeSiempre
  const titulo = `«${corta(i.texto, 60)}»`, que = i.articulo ? aQueVa(i.articulo) : 'Una idea para el país'
  return { ...cabeza({
    ruta: rutaDeIdea(i.id), titulo: `${titulo} · República del Simcluster`, dice: `${que}: ${i.texto}`, enX: `¿Lo firmas? ${titulo}`, diceEnX: `${que}. Se firma entrando con X.`,
    imagen: { url: `${rutaDeIdea(i.id)}/pliego.png`, alt: `Un pliego de firmas. ${que}: ${i.texto}` },
  }), robots: { index: false } } // si se retira, que no se quede en Google
}

export default async function PaginaDeUnaIdea({ params }) { const { idea } = await params; return <Ideas key={idea} enlace={idea} /> }
