// /u/arroba-código/foto: la foto guardada de quien está en la lista
import { foto } from '../../../../lib/servidor/foto.js'
import { compartida } from '../../../../lib/servidor/lista.js'

export async function GET(pet, { params }) {
  const g = await compartida((await params).u), f = g && await foto(g.a); if (!f) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } })
  return new Response(f.b, { headers: { 'content-type': f.tipo, 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=3600, s-maxage=300' } })
}
