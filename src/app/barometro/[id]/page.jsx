// /barometro/123…: la página del barómetro, abierta por un resultado. Es el enlace del post con el que se cuenta, para que X enseñe ese. Si no está o todavía no se ha cerrado, es la de siempre
import { after } from 'next/server'
import { Barometro } from '../../../componentes/barometro/Barometro.jsx'
import { esEncuesta, resultado, rutaDeEncuesta, votos } from '../../../lib/comun/barometro.js'
import { encuesta, encuestas } from '../../../lib/servidor/barometro.js'
import { cabeza, siLlega } from '../../../lib/servidor/cabeza.js'
import { metadata as laDeSiempre } from '../page.jsx'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function generateMetadata({ params }) {
  const { id } = await params, e = esEncuesta(id) && await siLlega(() => encuesta(id)); if (!e?.cerrada) return laDeSiempre
  const dice = `${votos(e.votos)} en X. El resultado, en el barómetro del CIX.`
  return { ...cabeza({
    ruta: rutaDeEncuesta(id), titulo: `${e.pregunta} · El barómetro del CIX`, dice, enX: e.pregunta, diceEnX: dice,
    imagen: { url: `${rutaDeEncuesta(id)}/resultado.png`, alt: `${e.pregunta} ${resultado(e).map(r => `${r.que}: ${r.parte}`).join('. ')}. ${votos(e.votos)}.` },
  }), robots: { index: false } } // si se retira, que no se quede en Google
}

export default async function PaginaDeUnResultado({ params }) { const { id } = await params; return <Barometro l={await encuestas(after)} cual={id} ahora={Date.now()} /> }
