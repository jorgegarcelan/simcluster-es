// /panel/poblacion.png: la imagen que enseña X del panel. Dice cuánta gente hay, pero no quién
import { siLlega } from '../../../lib/servidor/cabeza.js'
import { enOrden } from '../../../lib/servidor/lista.js'
import { poblacion, responde } from '../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
export async function GET() { const n = (await siLlega(enOrden))?.length; return responde('panel', n, () => poblacion(n)) }
