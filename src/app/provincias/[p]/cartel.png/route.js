// /provincias/28/cartel.png: la imagen que enseña X. Dice cuánta gente hay, pero no quién
import { GEO } from '../../../../lib/comun/geo.js'
import { cuantos, provincia } from '../../../../lib/comun/provincia.js'
import { enOrden, estrenos } from '../../../../lib/servidor/lista.js'
import { cartel } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export async function GET(pet, { params }) {
  const { p } = await params; if (!Object.hasOwn(GEO, p)) return Response.redirect(new URL('/og.png', pet.url), 302)
  const [todas, l] = await Promise.all([enOrden(), estrenos()]), { n, derbi } = provincia(p, todas.filter(g => g.p === p), cuantos(todas), Date.now())
  return new Response(await cartel(p, n, derbi, l.some(e => e.p === p)), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=300, s-maxage=300' } })
}
