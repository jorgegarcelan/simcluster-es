import { GEO } from '../../lib/comun/geo.js'
import { caja } from '../../lib/comun/provincia.js'

// La forma de una provincia, suelta y a lo que dé su caja. El color y el tamaño los pone quien la usa
export function Silueta({ p, className }) {
  const { x, y, w, h } = caja(p), m = Math.max(w, h) * .03
  return <svg className={className} viewBox={[x - m, y - m, w + 2 * m, h + 2 * m].map(n => +n.toFixed(1)).join(' ')} aria-hidden="true"><path d={GEO[p].d} /></svg>
}
