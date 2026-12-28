import { Escudo } from './Escudo.jsx'

// Lacre, con el escudo de la bandera. Va donde algo queda cerrado. El ancho lo pone quien lo usa
export function Lacre({ className }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" style={{ filter: 'var(--sombra-lacre)' }}>
      <path fill="var(--rojo)" d="M100 6c22-3 33 9 50 17s31 16 36 35-5 30 1 47 5 33-9 47-30 12-46 23-32 20-51 15-24-17-41-23S13 153 9 135s7-29 4-47S13 53 28 41s29-9 42-20 14-13 30-15z" />
      <circle cx="100" cy="99" r="70" fill="none" stroke="var(--rojo-oscuro)" strokeWidth="3" />
      <Escudo x="27" y="26" width="146" height="146" color="var(--papel)" hueco="var(--rojo)" />
    </svg>
  )
}
