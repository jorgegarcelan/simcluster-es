// /citaciones/sobre.png: la imagen que enseña X de la página donde se cita. No lleva a nadie, así que se dibuja una vez, al publicar
import { citacion } from '../../../lib/servidor/tarjeta.js'

export const dynamic = 'force-static'
export const GET = async () => new Response(await citacion(), { headers: { 'content-type': 'image/png' } })
