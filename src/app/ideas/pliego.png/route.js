// /ideas/pliego.png: la imagen que enseña X de las ideas. No lleva ninguna, así que se dibuja una vez, al publicar
import { pliego } from '../../../lib/servidor/tarjeta.js'

export const dynamic = 'force-static'
export const GET = async () => new Response(await pliego(), { headers: { 'content-type': 'image/png' } })
