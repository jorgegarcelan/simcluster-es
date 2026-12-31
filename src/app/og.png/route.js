// /og.png: la imagen que enseña X de las páginas que no tienen otra. Solo cambia con el código, así que se dibuja una vez, al publicar
import { general } from '../../lib/servidor/tarjeta.js'

export const dynamic = 'force-static'
export const GET = async () => new Response(await general(), { headers: { 'content-type': 'image/png' } })
