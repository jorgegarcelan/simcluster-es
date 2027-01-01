// /postales/id/postal.png: la imagen que enseña X de una postal
import { una } from '../../../../lib/servidor/postales.js'
import { postal } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export async function GET(pet, { params }) {
  const d = await una((await params).id); if (!d) return Response.redirect(new URL('/og.png', pet.url), 302)
  return new Response(await postal(d), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=300, s-maxage=300', 'x-robots-tag': 'noindex' } })
}
