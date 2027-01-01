// /concursos/dnia/a1b2c3…: la página del concurso, abierta por una candidatura. Es el enlace del tuit con el que se pide el voto, para que X enseñe ese diseño. Con ?ajena, la enseña otra persona. Si ya no está, X enseña la papeleta de siempre
import { notFound } from 'next/navigation'
import { Concurso } from '../../../../componentes/concursos/Concurso.jsx'
import { CONCURSOS } from '../../../../lib/comun/concursos.js'
import { siLlega } from '../../../../lib/servidor/cabeza.js'
import { cabezaDeCandidatura, cabezaDelConcurso } from '../../../../lib/servidor/cabezaDelConcurso.js'
import { elDeLaPagina, laDeX } from '../../../../lib/servidor/concursos.js'

export const dynamic = 'force-dynamic'
const lee = async params => { const { concurso: id, candidatura } = await params; return { id: CONCURSOS.some(c => c.id === id) ? id : null, candidatura } }

export async function generateMetadata({ params, searchParams }) {
  const { id, candidatura } = await lee(params); if (!id) return {}
  const c = await elDeLaPagina(id), x = await siLlega(() => laDeX(c, candidatura)); return x ? cabezaDeCandidatura(c, x, (await searchParams)?.ajena !== undefined) : cabezaDelConcurso(c)
}

export default async function PaginaDeUnaCandidatura({ params }) {
  const { id, candidatura } = await lee(params); if (!id) notFound()
  return <Concurso key={id + candidatura} id={id} mira={candidatura} />
}
