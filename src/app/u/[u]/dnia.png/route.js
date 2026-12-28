// /u/arroba-código/dnia.png: la imagen que enseña X
import { compartida } from '../../../../lib/servidor/lista.js'
import { tarjeta } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export async function GET(pet, { params }) {
  const g = await compartida((await params).u); if (!g) return Response.redirect(new URL('/og.png', pet.url), 302)
  return new Response(await tarjeta(g), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=300, s-maxage=300', 'x-robots-tag': 'noindex' } })
}
