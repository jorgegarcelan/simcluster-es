// /embajadas/ch/placa.png: la imagen que enseña X. No lleva a nadie, así que da igual quién se quite del mapa
import { deRuta } from '../../../../lib/comun/embajadas.js'
import { embajadas } from '../../../../lib/servidor/lista.js'
import { placa } from '../../../../lib/servidor/tarjeta.js'

export const maxDuration = 30
export async function GET(pet, { params }) {
  const e = deRuta((await params).pais), [x] = e ? await embajadas(e) : []; if (!x) return Response.redirect(new URL('/og.png', pet.url), 302)
  return new Response(await placa(x), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=300, s-maxage=300' } })
}
