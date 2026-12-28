// /api/disenos/…: una imagen de las que se han presentado a un concurso
import { lee } from '../../../../lib/servidor/imagenes.js'

// El navegador la guarda una hora como mucho, para que al retirarla deje de verse pronto
export async function GET(pet, { params }) {
  const f = await lee((await params).nombre).catch(e => { console.error('Sin imagen:', e.message) }); if (!f) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } })
  return new Response(f, { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=3600, s-maxage=300' } })
}
