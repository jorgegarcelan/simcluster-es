import { Concurso } from '../../../componentes/concursos/Concurso.jsx'
import { cierra, CONCURSOS } from '../../../lib/comun/concursos.js'
import { cabeza } from '../../../lib/servidor/cabeza.js'
import { abierto, elDeLaPagina } from '../../../lib/servidor/concursos.js'

export const dynamicParams = false
export const revalidate = 3600 // la fecha se puede cambiar desde /administracion, y aquí sale en la tarjeta de X
export const generateStaticParams = () => CONCURSOS.map(c => ({ concurso: c.id }))

export async function generateMetadata({ params }) {
  const c = await elDeLaPagina((await params).concurso), si = abierto(c)
  return cabeza({ ruta: `/concursos/${c.id}`, titulo: `${c.titulo} · República del Simcluster`, dice: `${c.que} ${c.gana} ${si ? 'Se vota hasta el' : 'Se cerró el'} ${cierra(c)}.`, enX: `${c.titulo}: ${si ? 'vota hasta el' : 'se cerró el'} ${cierra(c)}` })
}

export default async function PaginaDeUnConcurso({ params }) { const { concurso: id } = await params; return <Concurso key={id} id={id} /> }
