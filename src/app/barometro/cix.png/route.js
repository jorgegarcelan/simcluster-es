// /barometro/cix.png: la imagen que enseña X del barómetro. No lleva ninguna encuesta, así que se dibuja una vez, al publicar
import { cix } from '../../../lib/servidor/tarjeta.js'

export const dynamic = 'force-static'
export const GET = async () => new Response(await cix(), { headers: { 'content-type': 'image/png' } })
