// /mapa/censo.png: la imagen que enseña X del mapa. Dice en qué provincias hay gente, pero no quién
import { clave, cuantos } from '../../../lib/comun/provincia.js'
import { siLlega } from '../../../lib/servidor/cabeza.js'
import { enOrden } from '../../../lib/servidor/lista.js'
import { censo, responde } from '../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
export async function GET() { const gente = await siLlega(enOrden), hay = cuantos(gente ?? []); return responde('mapa', gente && clave(hay), () => censo(hay)) }
