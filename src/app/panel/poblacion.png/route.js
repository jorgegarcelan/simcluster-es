// /panel/poblacion.png: la imagen que enseña X del panel. Dice cuánta gente hay, pero no quién
import { siLlega } from '../../../lib/servidor/cabeza.js'
import { enOrden } from '../../../lib/servidor/lista.js'
import { poblacion } from '../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export const dynamic = 'force-dynamic'
let hecha = {} // la última, para no dibujarla otra vez si alguien la pide sin parar
export async function GET() {
  const n = (await siLlega(enOrden))?.length ?? 0; if (hecha.n !== n) hecha = { n, png: await poblacion(n) }
  return new Response(hecha.png, { headers: { 'content-type': 'image/png', 'cache-control': `public, max-age=${n ? 300 : 0}, s-maxage=${n ? 300 : 15}` } })
}
