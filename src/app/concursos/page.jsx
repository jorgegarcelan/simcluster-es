import { Concursos } from '../../componentes/concursos/Concursos.jsx'
import { enFrase, plazo } from '../../lib/comun/concursos.js'
import { cabeza, siLlega } from '../../lib/servidor/cabeza.js'
import { abierto, elAbierto, fechas } from '../../lib/servidor/concursos.js'

export const revalidate = 300 // qué concurso está abierto y hasta cuándo, que sale en la imagen de X

export async function generateMetadata() {
  const l = await siLlega(fechas), c = elAbierto(l)
  return cabeza({
    ruta: '/concursos',
    titulo: 'Concursos · República del Simcluster',
    dice: 'Lo que le falta a la República del Simcluster lo propone y lo vota su gente. Lo que gana se usa.',
    enX: 'Concursos de la República del Simcluster',
    diceEnX: 'Entra con X para presentarte o votar. Lo que gana se usa.',
    imagen: { url: `/concursos/papeleta.png${c ? `?v=${c.id}-${c.hasta.slice(0, 10)}` : l ? '?v=ninguno' : ''}`, alt: c ? `Una papeleta: vota ${enFrase(c)} ${plazo(c)}.` : 'Una papeleta. Lo que le falta al país lo vota su gente.' },
  })
}

export default async function PaginaDeConcursos() { return <Concursos l={(await siLlega(fechas))?.map(c => ({ id: c.id, hasta: c.hasta, abierto: abierto(c), espera: c.espera }))} /> }
