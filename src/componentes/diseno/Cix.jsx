import { CIX } from '../../lib/comun/barometro.js'
import { LLAVES } from '../../lib/comun/escudo.js'

// El logo del Centro de Investigaciones de X. Va del color del texto. hueco: el de lo que lleva dentro
export const Cix = ({ hueco = 'var(--fondo)', ...mas }) => (
  <svg viewBox={CIX.caja.join(' ')} aria-hidden="true" fill="currentColor" {...mas}>
    <path d={LLAVES} /><path d={CIX.bocadillo} /><path fill={hueco} d={CIX.huecos} /><path fill="none" stroke="currentColor" strokeWidth={CIX.grueso} d={CIX.aspa} />
  </svg>
)
