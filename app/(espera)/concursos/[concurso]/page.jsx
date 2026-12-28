import { Concurso } from '../../../../componentes/espera/Concurso.jsx'
import { cierra, concurso, CONCURSOS } from '../../../../lib/comun/concursos.js'
import { cabeza } from '../../../../lib/espera/cabeza.js'

export const dynamicParams = false
export const generateStaticParams = () => CONCURSOS.map(c => ({ concurso: c.id }))

export async function generateMetadata({ params }) {
  const c = concurso((await params).concurso)
  return cabeza({ ruta: `/concursos/${c.id}`, titulo: `${c.titulo} · República del Simcluster`, dice: `${c.que} ${c.gana} Se vota hasta el ${cierra(c)}.`, enX: `${c.titulo}: vota hasta el ${cierra(c)}` })
}

export default async function PaginaDeUnConcurso({ params }) { const { concurso: id } = await params; return <Concurso key={id} id={id} /> }
