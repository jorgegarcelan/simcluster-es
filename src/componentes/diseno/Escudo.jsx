import { CAMPO, CORONA, GRUESO, LLAVES, NODOS, PUERTA, RED } from '../../lib/comun/escudo.js'

// El escudo de la bandera, suelto. Va del color del texto. hueco: el de lo que lleva dentro
export function Escudo({ hueco = 'var(--fondo)', ...mas }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" fill="currentColor" {...mas}>
      <path d={LLAVES} /><path d={CORONA} /><path d={CAMPO} />
      <path fill={hueco} d={PUERTA} /><path fill="none" stroke={hueco} strokeWidth={GRUESO} strokeLinejoin="round" d={RED} /><path fill={hueco} d={NODOS} />
    </svg>
  )
}
