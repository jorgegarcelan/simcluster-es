// /citaciones/arroba/papel.png: la imagen que enseña X. Solo lleva lo que dice su dirección: ni foto, ni si esa persona está en la lista
import { arroba } from '../../../../lib/comun/arroba.js'
import { citacion } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export async function GET(pet, { params }) {
  const { a } = await params, url = new URL(pet.url); if (arroba(a) !== a) return Response.redirect(new URL('/og.png', url), 302)
  return new Response(await citacion(a, url.searchParams.get('por')), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400, s-maxage=86400', 'x-robots-tag': 'noindex' } })
}
