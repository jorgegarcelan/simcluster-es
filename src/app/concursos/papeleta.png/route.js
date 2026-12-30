// /concursos/papeleta.png: la imagen que enseña X de los concursos, con el que está abierto. Con ?de=, la de ese
import { siLlega } from '../../../lib/servidor/cabeza.js'
import { abierto, elAbierto, fechas } from '../../../lib/servidor/concursos.js'
import { papeleta, responde } from '../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
export async function GET(req) {
  const l = await siLlega(fechas), de = req && new URL(req.url).searchParams.get('de'), suyo = de && l?.find(c => c.id === de && abierto(c)), c = suyo || elAbierto(l)
  return responde(suyo ? `concursos-${de}` : 'concursos', l && (c ? c.id + c.hasta + c.espera : 'ninguno'), () => papeleta(c))
}
