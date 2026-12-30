// /constitucion/tapa.png: la imagen que enseña X de la Constitución. Solo cambia con el código, así que se dibuja una vez, al publicar
import { tapa } from '../../../lib/servidor/tarjeta.js'

export const dynamic = 'force-static'
export const GET = async () => new Response(await tapa(), { headers: { 'content-type': 'image/png' } })
