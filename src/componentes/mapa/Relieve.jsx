import { GEO } from '../../lib/comun/geo.js'
import { caja } from '../../lib/comun/provincia.js'
import css from './relieve.module.css'

const CANTO = 14 // de cuántas capas es el canto

// La forma de una provincia, en una pieza de latón amarillo con su canto y grabada a líneas. Es la misma del cartel que enseña X. El tamaño lo pone quien la usa
export function Relieve({ p, className = '' }) {
  const { x, y, w, h } = caja(p), lado = Math.max(w, h), m = lado * .03, alto = lado * .055, d = GEO[p].d, r = n => +n.toFixed(1)
  const rayas = Array.from({ length: Math.ceil(h / lado * 42) + 4 }, (_, i) => `M${r(x)} ${r(y + (i - 2) * lado / 42)}` + Array.from({ length: 12 }, (_, u) => `L${r(x + w * (u + 1) / 12)} ${r(y + (i - 2) * lado / 42 + lado * .018 * Math.sin((u + 1) * .8 + i / 7))}`).join('')).join('')
  return (
    <svg className={`${css.relieve} ${className}`} viewBox={[x - m, y - m, w + 2 * m, h + 2 * m + alto].map(r).join(' ')} strokeWidth={r(lado * .008)} aria-hidden="true">
      <defs><path id={`forma-${p}`} d={d} /><clipPath id={`dentro-${p}`}><path d={d} /></clipPath></defs>
      <g className={css.canto}>{Array.from({ length: CANTO }, (_, i) => <use key={i} href={`#forma-${p}`} y={r(alto * (CANTO - i) / CANTO)} />)}</g>
      <use className={css.cara} href={`#forma-${p}`} />
      <path className={css.rayas} clipPath={`url(#dentro-${p})`} strokeWidth={r(lado * .0045)} d={rayas} />
      <use className={css.filo} href={`#forma-${p}`} />
    </svg>
  )
}
