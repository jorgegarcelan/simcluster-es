// Quién ha hecho la República. Se guarda una hora: GitHub deja preguntar sesenta veces por hora sin clave
import { fundadores } from '../../../lib/servidor/fundadores.js'
import { json } from '../../../lib/servidor/participa.js'

export const dynamic = 'force-dynamic'
export async function GET() {
  try { return json(200, { fundadores: await fundadores() }, 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400') } catch (e) { console.error(e); return json(500, { error: 'leer' }) }
}
