// Con qué se hacen las cuentas del panel: quién vive aquí, cuándo llegó y qué embajadas hay. Se guarda unos segundos, como el mapa
import { enPanel } from '../../../lib/servidor/lista.js'
import { json, PUBLICA } from '../../../lib/servidor/participa.js'

export const dynamic = 'force-dynamic'
export async function GET() {
  try { return json(200, await enPanel(), PUBLICA) } catch (e) { console.error(e); return json(500, { error: 'leer' }) }
}
