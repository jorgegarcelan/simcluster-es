// /barometro/123…/resultado.png: la imagen que enseña X de un resultado. De una que no está o sigue abierta, la de siempre: así tampoco se sabe por aquí quién va ganando
import { esEncuesta } from '../../../../lib/comun/barometro.js'
import { encuesta } from '../../../../lib/servidor/barometro.js'
import { siLlega } from '../../../../lib/servidor/cabeza.js'
import { resultadoDe, responde } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
export async function GET(pet, { params }) {
  const { id } = await params, e = esEncuesta(id) && await siLlega(() => encuesta(id)); if (!e?.cerrada) return Response.redirect(new URL('/barometro/cix.png', pet.url), 302)
  return responde(`barometro/${id}`, JSON.stringify(e), () => resultadoDe(e))
}
