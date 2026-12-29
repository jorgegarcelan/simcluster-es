// Lo que tienen en común las ideas y los concursos: quién puede participar, quién modera, qué se enseña de cada persona y cómo contestan sus rutas
import { sesion } from './galletas.js'
import { persona, toca, ver } from './lista.js'

const MODERA = [1] // quien puede retirar lo de otra persona, por el número de su DNIA, que no se vuelve a dar. Por la arroba no: si la deja, la puede coger cualquiera
export const id = a => a.toLowerCase()
export const modera = n => MODERA.includes(n)
// Solo quien ha demostrado que la cuenta es suya. f recibe el sql, la sal del día y el número de su DNIA
export const conX = (a, clave, f) => toca(a, clave, (sql, g, sal) => g.j ? f(sql, sal, g.n) : { igual: true, fuera: true })
// De quien no sale en el mapa solo se enseña la arroba. filas: las de republica.gente
export const autores = filas => new Map(filas.map(f => { const g = persona(f); return [f.id, { a: g.a, ...(!g.x && { ver: ver(g), k: g.k?.[0] }) }] }))

export const json = (c, o, cache = 'no-store') => Response.json(o, { status: c, headers: { 'cache-control': cache } })
export const PUBLICA = 'public, max-age=0, s-maxage=15, stale-while-revalidate=30' // la de todo el mundo se guarda unos segundos, como la del mapa
// Para cambiar algo. f recibe la arroba, la clave, lo que se manda y la IP
export const atiende = f => async pet => {
  if (URL.parse(pet.headers.get('origin') ?? '')?.host !== pet.headers.get('host')) return json(403, { error: 'origen' })
  const { a, clave } = sesion(pet); if (!a) return json(401, { error: 'fuera' })
  const d = await pet.json().catch(() => null); if (!d || typeof d !== 'object') return json(400, { error: 'datos' })
  try {
    const { igual, ...r } = await f(a, clave, d, pet.headers.get('x-real-ip') ?? 'local')
    return r.fuera ? json(401, { error: 'fuera' }) : r.tope ? json(429, { error: 'tope' }) : r.noEsta ? json(404, { error: 'noEsta' }) : r.mal ? json(400, { error: 'mal', dice: r.mal }) : json(200, r)
  } catch (e) { console.error(e); return json(500, { error: 'guardar' }) }
}
