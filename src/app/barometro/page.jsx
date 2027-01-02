// /barometro: las encuestas del CIX, que se votan en X, y sus resultados
import { after } from 'next/server'
import { Barometro } from '../../componentes/barometro/Barometro.jsx'
import { encuestas } from '../../lib/servidor/barometro.js'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const dynamic = 'force-dynamic'
export const maxDuration = 30
export const metadata = cabeza({
  ruta: '/barometro',
  titulo: 'El barómetro del CIX · República del Simcluster',
  dice: 'Las encuestas del Centro de Investigaciones de X, el de la República del Simcluster. Se vota en X y el resultado sale aquí.',
  enX: 'El barómetro del CIX',
  diceEnX: 'Las encuestas del Simcluster. Se vota en X y el resultado sale aquí.',
  imagen: { url: '/barometro/cix.png', alt: 'El logo del Centro de Investigaciones de X: un bocadillo con dos respuestas, una de ellas marcada' },
})

export default async function PaginaDelBarometro() { return <Barometro l={await encuestas(after)} ahora={Date.now()} /> }
