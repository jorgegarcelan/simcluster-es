// Las postales: ver las que te han llegado, mandar una y romperla
import { sesion } from '../../../lib/servidor/galletas.js'
import { busca } from '../../../lib/servidor/lista.js'
import { atiende, json } from '../../../lib/servidor/participa.js'
import { manda, recibidas, rompe } from '../../../lib/servidor/postales.js'

// Solo las tuyas, y solo si has entrado con X: a quien está en la lista la ha podido apuntar otra persona
export async function GET(pet) {
  try { const { a, clave } = sesion(pet), g = a && await busca(a, clave); return json(200, { postales: g?.j ? await recibidas(g.a) : [] }) } catch (e) { console.error(e); return json(500, { error: 'leer' }) }
}
export const POST = atiende((a, clave, d) => manda(a, clave, d))
export const DELETE = atiende((a, clave, d) => rompe(a, clave, d.id))
