// /concursos/papeleta.png: la imagen que enseña X de los concursos, con el que está abierto
import { siLlega } from '../../../lib/servidor/cabeza.js'
import { elAbierto, fechas } from '../../../lib/servidor/concursos.js'
import { papeleta, responde } from '../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
export async function GET() { const l = await siLlega(fechas), c = elAbierto(l); return responde('concursos', l && (c ? c.id + c.hasta : 'ninguno'), () => papeleta(c)) }
