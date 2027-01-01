// /boletin/3/portada.png: la imagen que enseña X de un número del BOS. Solo lleva el número y la fecha, así que no cambia nunca
import { deLaRuta, fechaDe } from '../../../../lib/comun/boletin.js'
import { numero } from '../../../../lib/comun/panel.js'
import { portada } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export async function GET(pet, { params }) {
  const n = deLaRuta((await params).n, numero(Date.now())); if (!n) return Response.redirect(new URL('/og.png', pet.url), 302)
  return new Response(await portada(n, fechaDe(n)), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400, s-maxage=86400' } })
}
