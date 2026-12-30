import { Mapa } from '../../componentes/mapa/Mapa.jsx'
import { clave, cuantos } from '../../lib/comun/provincia.js'
import { cabeza, siLlega } from '../../lib/servidor/cabeza.js'
import { enOrden } from '../../lib/servidor/lista.js'

export const revalidate = 300 // dónde vive la gente, que sale en la imagen de X. Lo que se ve en la página lo pide ella

export async function generateMetadata() {
  const gente = await siLlega(enOrden), hay = cuantos(gente ?? []), n = Object.keys(hay).length
  return cabeza({
    ruta: '/mapa',
    titulo: 'Quién vive en cada provincia · República del Simcluster',
    dice: 'El mapa de la República del Simcluster, con la gente que ya tiene su DNIA.',
    enX: 'Quién vive en cada provincia de la República del Simcluster',
    diceEnX: 'El mapa, con la gente que ya tiene su DNIA.',
    imagen: { url: `/mapa/censo.png${gente ? `?v=${clave(hay)}` : ''}`, alt: `El mapa de las 52 provincias${n ? `. Hay gente en ${n}` : ''}.` },
  })
}

export default function PaginaDelMapa() { return <Mapa /> }
