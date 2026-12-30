import { Panel } from '../../componentes/panel/Panel.jsx'
import { hito, num } from '../../lib/comun/panel.js'
import { cabeza, siLlega } from '../../lib/servidor/cabeza.js'
import { enOrden } from '../../lib/servidor/lista.js'

export const revalidate = 300 // cuánta gente hay, que sale en la imagen de X. Lo que se ve en la página lo pide ella

export async function generateMetadata() {
  const n = (await siLlega(enOrden))?.length
  return cabeza({
    ruta: '/panel',
    titulo: 'Estado de la República del Simcluster',
    dice: 'Cómo va el país: cuánta gente hay, el paro, el PIB, el mapa por provincias y qué puedes hacer tú para moverlo.',
    diceEnX: 'Cuánta gente hay, el paro, el PIB y qué puedes hacer tú para moverlo.',
    imagen: n ? { url: `/panel/poblacion.png?v=${n}`, alt: `En la República del Simcluster ${n === 1 ? 'hay una persona' : `hay ${num(n)} personas`}. ${hito(n) - n === 1 ? 'Falta una' : `Faltan ${num(hito(n) - n)}`} para ser ${num(hito(n))}.` } : { url: '/panel/poblacion.png', alt: 'Estado de la República del Simcluster. Faltas tú.' },
  })
}

export default function PaginaDelPanel() { return <Panel /> }
