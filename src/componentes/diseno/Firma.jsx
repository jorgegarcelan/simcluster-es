import { semilla } from '../../lib/comun/grabado.js'
import css from './firma.module.css'

// Lo que avanza cada letra en las tres firmas, en partes de su cuerpo y tirando por lo alto. Con esto, una arroba larga o en mayúsculas encoge lo justo para caber
const avanza = c => /[A-Z]/.test(c) ? .96 : /[\d_]/.test(c) ? .7 : /[mw]/.test(c) ? .68 : .43

// La firma de una arroba. La letra, el tamaño y la inclinación salen de ella, así que siempre firma igual.
// Se escala con el tamaño de letra de donde esté, y no pasa del ancho del contenedor más cercano (container-type:inline-size)
export function Firma({ a, tuya, className = '' }) {
  const n = semilla(a.toLowerCase()), cuerpo = .86 + (n >>> 4) % 5 * .07, largo = cuerpo * [...a].reduce((s, c) => s + avanza(c), 0)
  return <span className={`${css.firma} ${[css.una, css.dos, css.tres][n % 3]} ${tuya ? css.tuya : ''} ${className}`} style={{ '--cuerpo': cuerpo.toFixed(2), '--largo': largo.toFixed(2), '--gira': `${(((n >>> 7) % 7 - 4) * .8).toFixed(1)}deg` }}><span>{a}</span></span>
}
