import { Concurso } from '../../../componentes/concursos/Concurso.jsx'
import { CONCURSOS } from '../../../lib/comun/concursos.js'
import { cabezaDelConcurso } from '../../../lib/servidor/cabezaDelConcurso.js'
import { elDeLaPagina } from '../../../lib/servidor/concursos.js'

export const dynamicParams = false
export const revalidate = 3600 // la fecha se puede cambiar desde /administracion, y aquí sale en la tarjeta de X
export const generateStaticParams = () => CONCURSOS.map(c => ({ concurso: c.id }))

export const generateMetadata = async ({ params }) => cabezaDelConcurso(await elDeLaPagina((await params).concurso))

export default async function PaginaDeUnConcurso({ params }) { const { concurso: id } = await params; return <Concurso key={id} id={id} /> }
