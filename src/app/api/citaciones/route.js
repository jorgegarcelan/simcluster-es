// Contar que alguien ha citado, sin decir a quién. No hace falta haber entrado. Si no se puede contar no pasa nada: el tuit sale igual
import { esMotivo } from '../../../lib/comun/citaciones.js'
import { citada } from '../../../lib/servidor/lista.js'
import { json, noSale } from '../../../lib/servidor/participa.js'

export async function POST(pet) {
  if (URL.parse(pet.headers.get('origin') ?? '')?.host !== pet.headers.get('host')) return json(403, { error: 'origen' })
  const { por } = await pet.json().catch(() => null) ?? {}; if (!esMotivo(por)) return json(400, { error: 'datos' })
  try { return (await citada(por, pet.headers.get('x-real-ip') ?? 'local')).tope ? json(429, { error: 'tope' }) : json(200, {}) } catch (e) { return noSale(e) }
}
