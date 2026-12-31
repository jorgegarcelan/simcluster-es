// /postales/muestra.png: la imagen que enseña X de la página donde se escriben. No es de nadie, así que se dibuja una vez, al publicar
import { postal } from '../../../lib/servidor/tarjeta.js'

export const dynamic = 'force-static'
export const GET = async () => new Response(await postal(), { headers: { 'content-type': 'image/png' } })
