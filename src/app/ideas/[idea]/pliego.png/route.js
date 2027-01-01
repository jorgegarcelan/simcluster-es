// /ideas/a1b2c3…/pliego.png: la imagen que enseña X del enlace de una idea. Si ya no está, el pliego en blanco
import { siLlega } from '../../../../lib/servidor/cabeza.js'
import { laDeX } from '../../../../lib/servidor/ideas.js'
import { pliego, pliegoDe, responde } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
export async function GET(_, { params }) {
  const { idea } = await params, i = await siLlega(() => laDeX(idea))
  return i ? responde(`idea-${i.id}`, i.id, () => pliegoDe(i)) : responde('ideas', null, pliego)
}
