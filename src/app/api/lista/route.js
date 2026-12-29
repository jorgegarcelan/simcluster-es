import { autorDe, cargosDe, delDnia } from '../../../lib/servidor/cargo.js'
import { abre, abrePanel, bioDe, sesion } from '../../../lib/servidor/galletas.js'
import { arroba, busca, cierra, muestra, nombra, provincia, quita, rota, situa, turno, turnoBusca } from '../../../lib/servidor/lista.js'
import { tuitsDe } from '../../../lib/servidor/tuits.js'

export const maxDuration = 120 // buscar los tuits de alguien puede tardar

const json = (c, o, ...galletas) => Response.json(o, { status: c, headers: [['cache-control', 'no-store'], ...galletas.filter(Boolean).map(g => ['set-cookie', g])] })
const atiende = f => async pet => {
  if (URL.parse(pet.headers.get('origin') ?? '')?.host !== pet.headers.get('host')) return json(403, { error: 'origen' })
  const d = await pet.json().catch(() => null), a = arroba(d?.arroba); if (!a) return json(400, { error: 'arroba' })
  const s = sesion(pet), clave = /^[0-9a-f]{32}$/.test(d.clave) ? d.clave : s.a?.toLowerCase() === a.toLowerCase() ? s.clave : undefined // quien se apuntó antes de que hubiera cookie la manda en d
  try { return await f(a, d, pet, clave) } catch (e) { console.error(e); return json(500, { error: 'guardar' }) }
}

// Quién eres, al volver
export async function GET(pet) {
  const { a, clave } = sesion(pet); if (!a) return json(200, {})
  try { const g = await busca(a, clave); return g ? json(200, g, abre(g.a, clave, pet), g.rol && abrePanel(g.a, clave, pet)) : json(404, { error: 'fuera' }, abre('', '', pet), abrePanel('', '', pet)) } catch (e) { console.error(e); return json(500, { error: 'guardar' }) }
}
// Quien ya ha entrado. Según lo que llegue: pone la provincia, le saca o le quita del mapa, busca sus tuits, lee el del enlace, pasa a la siguiente propuesta o solo dice cómo está
export const PUT = atiende(async (a, d, pet, clave) => {
  const g = await busca(a, clave), ip = pet.headers.get('x-real-ip') ?? 'local', no = dice => json(400, { error: 'tuit', dice }); if (!g) return json(404, { error: 'fuera' })
  const { a: suya, ...tiene } = g, da = ({ igual, ...r }) => r.k ? json(200, r) : json(502, { error: 'cargo' }), hecho = ({ a: _, igual, ...r }) => json(r.fuera ? 404 : 200, r.fuera ? { error: 'fuera' } : r)
  if (d.provincia !== undefined) { const p = provincia(d.provincia); return p ? hecho(await situa(a, clave, p)) : json(400, { error: 'provincia' }) }
  if (typeof d.mapa === 'boolean') return hecho(await muestra(a, clave, d.mapa))
  if (d.otro) return da(await rota(a, clave))
  if (d.busca) {
    if (!(await turnoBusca(a, clave, ip)).bien) return json(200, { ...tiene, busca: false })
    const l = await tuitsDe(suya), bio = bioDe(suya, pet) || l?.bio // la de X, y si no, la que haya encontrado la búsqueda
    return l ? da(await nombra(a, await cargosDe({ ...l, bio }), clave)) : json(200, { ...tiene, busca: false })
  }
  if (!d.enlace || (g.k && g.quedan < 1)) return json(200, tiene, abre(suya, clave, pet))
  const t = await autorDe(d.enlace); if (t.error) return no(t.error)
  if (t.autor.toLowerCase() !== a.toLowerCase()) return no(`Ese tuit es de @${t.autor}, no de @${suya}.`)
  if (!/\p{L}{2}/u.test(t.texto)) return no('Ahí no hay texto que leer. Prueba con otro tuit.')
  if (delDnia(t.texto)) return no('Ese es el del DNIA, que es igual para todo el mundo. Prueba con otro.')
  if (!(await turno(ip)).bien) return json(429, { error: 'tope' })
  return da(await nombra(a, await cargosDe({ tuits: [t.texto] }), clave))
})
// Con sal, solo se cierra la sesión en este navegador, y su clave deja de valer
export const DELETE = atiende(async (a, d, pet, clave) => {
  if (d.sal) { if (clave) await cierra(a, clave); return json(200, { quitada: false }, abre('', '', pet), abrePanel('', '', pet)) }
  const quitada = !!clave && (await quita(a, clave)).quitada
  return json(200, { quitada }, ...(quitada ? [abre('', '', pet), abrePanel('', '', pet)] : []))
})
