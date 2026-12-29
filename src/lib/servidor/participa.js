// Lo que tienen en común las ideas y los concursos: quién puede participar, qué se enseña de cada persona y cómo contestan sus rutas
import { manda, puede } from '../comun/equipo.js'
import { sesion } from './galletas.js'
import { persona, rango, toca, ver } from './lista.js'

export const id = a => a.toLowerCase()
// Si con ese rol se puede retirar lo de esa persona
export const modera = (rol, de) => puede(rol, 'retirar') && manda(rol, rango(de))
// Solo quien ha demostrado que la cuenta es suya. f recibe el sql, la sal del día y a esa persona
export const conX = (a, clave, f) => toca(a, clave, (sql, g, sal) => g.j ? f(sql, sal, g) : { igual: true, fuera: true })
// De quien no sale en el mapa solo se enseña la arroba. filas: las de republica.gente. rol: el de quien mira, para decirle quién es y qué puede retirar
export const autores = (filas, rol) => new Map(filas.map(f => { const g = persona(f); return [f.id, { a: g.a, ...(!g.x && { ver: ver(g), k: g.k?.[0] }), ...(rol && { n: g.n }), ...(modera(rol, g) && { modera: true }) }] }))

export const json = (c, o, cache = 'no-store') => Response.json(o, { status: c, headers: { 'cache-control': cache } })
// Lo que se contesta cuando algo no se ha podido guardar. Que la lista esté cerrada no es un fallo: la ha cerrado quien lleva la web
export const noSale = e => { if (e.cerrada) return json(503, { error: 'parada' }); console.error(e); return json(500, { error: 'guardar' }) }
export const PUBLICA = 'public, max-age=0, s-maxage=15, stale-while-revalidate=30' // la de todo el mundo se guarda unos segundos, como la del mapa
// Para cambiar algo. f recibe la arroba, la clave, lo que se manda y la IP
export const atiende = f => async pet => {
  if (URL.parse(pet.headers.get('origin') ?? '')?.host !== pet.headers.get('host')) return json(403, { error: 'origen' })
  const { a, clave } = sesion(pet); if (!a) return json(401, { error: 'fuera' })
  const d = await pet.json().catch(() => null); if (!d || typeof d !== 'object') return json(400, { error: 'datos' })
  try {
    const { igual, ...r } = await f(a, clave, d, pet.headers.get('x-real-ip') ?? 'local')
    return r.fuera ? json(401, { error: 'fuera' }) : r.noPuede ? json(403, { error: 'rol' }) : r.tope ? json(429, { error: 'tope' }) : r.noEsta ? json(404, { error: 'noEsta' }) : r.mal ? json(400, { error: 'mal', dice: r.mal }) : json(200, r)
  } catch (e) { return noSale(e) }
}
