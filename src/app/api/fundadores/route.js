// Quién ha hecho la República y cuántos avisos quedan abiertos. Se guarda una hora: GitHub deja preguntar sesenta veces por hora sin clave
import { deuda, fundadores } from '../../../lib/servidor/fundadores.js'
import { json } from '../../../lib/servidor/participa.js'

export const dynamic = 'force-dynamic'
export async function GET() {
  try { const [l, avisos] = await Promise.all([fundadores(), deuda()]); return json(200, { fundadores: l, avisos }, 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400') } catch (e) { console.error(e); return json(500, { error: 'leer' }) }
}
