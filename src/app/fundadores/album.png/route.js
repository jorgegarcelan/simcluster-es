// /fundadores/album.png: la imagen que enseña X de los fundadores. No dice cuántos son, porque habría que preguntárselo a GitHub cada vez, y así se dibuja una sola, al publicar
import { album } from '../../../lib/servidor/tarjeta.js'

export const dynamic = 'force-static'
export const GET = async () => new Response(await album(), { headers: { 'content-type': 'image/png' } })
