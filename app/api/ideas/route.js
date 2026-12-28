// Las ideas para el país: verlas, proponer, firmar y retirar
import { sesion } from '../../../lib/espera/galletas.js'
import { firma, ideas, modera, propone, retira } from '../../../lib/espera/ideas.js'
import { busca } from '../../../lib/espera/lista.js'

const json = (c, o, cache = 'no-store') => Response.json(o, { status: c, headers: { 'cache-control': cache } })

// La de todo el mundo se guarda unos segundos, como la del mapa. Quien ha entrado pide la suya con ?mias, que no se guarda en ningún sitio
export async function GET(pet) {
  try {
    if (!new URL(pet.url).searchParams.has('mias')) return json(200, { ideas: await ideas() }, 'public, max-age=0, s-maxage=15, stale-while-revalidate=30')
    const { a, clave } = sesion(pet), g = a && await busca(a, clave); return g?.j ? json(200, { yo: g.a, modera: modera(g.a), ideas: await ideas(g.a) }) : json(200, { ideas: await ideas() })
  } catch (e) { console.error(e); return json(500, { error: 'leer' }) }
}

const atiende = f => async pet => {
  const o = pet.headers.get('origin'); if (!o || new URL(o).host !== pet.headers.get('host')) return json(403, { error: 'origen' })
  const { a, clave } = sesion(pet); if (!a) return json(401, { error: 'fuera' })
  const d = await pet.json().catch(() => null); if (!d || typeof d !== 'object') return json(400, { error: 'datos' })
  try {
    const { igual, ...r } = await f(a, clave, d, pet.headers.get('x-real-ip') ?? 'local')
    return r.fuera ? json(401, { error: 'fuera' }) : r.tope ? json(429, { error: 'tope' }) : r.noEsta ? json(404, { error: 'noEsta' }) : r.mal ? json(400, { error: 'mal', dice: r.mal }) : json(200, r)
  } catch (e) { console.error(e); return json(500, { error: 'guardar' }) }
}
const cual = d => String(d.id ?? '')
export const POST = atiende((a, clave, d, ip) => propone(a, clave, d, ip))
export const PUT = atiende((a, clave, d, ip) => firma(a, clave, cual(d), d.firma === true, ip))
export const DELETE = atiende((a, clave, d) => retira(a, clave, cual(d)))
