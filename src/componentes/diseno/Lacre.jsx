import { useId } from 'react'
import { Escudo } from './Escudo.jsx'
import css from './lacre.module.css'

const GOTA = 'M100 6c22-3 33 9 50 17s31 16 36 35-5 30 1 47 5 33-9 47-30 12-46 23-32 20-51 15-24-17-41-23S13 153 9 135s7-29 4-47S13 53 28 41s29-9 42-20 14-13 30-15z'

// Lacre, con el escudo de la bandera apretado en la cera. Va donde algo queda cerrado. El ancho lo pone quien lo usa. La luz le da de arriba a la izquierda, como a la piel de la Constitución
export function Lacre({ className }) {
  const id = useId(), de = n => `url(#${id}${n})`
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" style={{ filter: 'var(--sombra-lacre)' }}>
      <defs>
        <radialGradient id={`${id}cera`} cx=".34" cy=".24" r=".86"><stop className={css.clara} /><stop className={css.cera} offset=".42" /><stop className={css.oscura} offset="1" /></radialGradient>
        <radialGradient id={`${id}fondo`} cx=".64" cy=".7" r=".8"><stop className={css.media} /><stop className={css.cera} offset=".5" /><stop className={css.oscura} offset="1" /></radialGradient>
        <linearGradient id={`${id}luz`} x1=".1" x2=".8" y1="0" y2="1"><stop className={css.brilla} /><stop className={css.apaga} offset=".46" /></linearGradient>
        <linearGradient id={`${id}sombra`} x1=".9" x2=".2" y1="1" y2="0"><stop className={css.negra} /><stop className={css.nada} offset=".5" /></linearGradient>
        <linearGradient id={`${id}canto`} x1=".15" x2=".85" y1=".1" y2=".9"><stop className={css.negra} /><stop className={css.nada} offset=".5" /><stop className={css.apaga} offset=".5" /><stop className={css.brilla} offset="1" /></linearGradient>
        <clipPath id={`${id}gota`}><path d={GOTA} /></clipPath>
      </defs>
      <path fill={de('cera')} d={GOTA} />
      <g clipPath={de('gota')} fill="none">
        <path className={css.borroso} stroke={de('sombra')} strokeWidth="20" d={GOTA} /><path className={css.borroso} stroke={de('luz')} strokeWidth="9" d={GOTA} transform="translate(3 4)" />
        <path className={css.reflejo} d="M34 62C36 50 46 46 56 40M22 118C20 106 24 98 23 88M150 36C160 40 168 46 172 56" />
      </g>
      {/* La cera que echa a los lados el cuño, y el hueco que deja */}
      <circle className={css.borroso} cx="100" cy="99" r="74" fill="none" stroke={de('luz')} strokeWidth="6" /><circle cx="100" cy="99" r="69" fill={de('fondo')} /><circle cx="100" cy="99" r="67.5" fill="none" stroke={de('canto')} strokeWidth="4" />
      <g className={css.perlas}><circle cx="101" cy="100.2" r="60" /><circle cx="100" cy="99" r="60" /></g>
      <Escudo className={css.hundido} x="35" y="35" width="134" height="134" hueco="none" /><Escudo className={css.filo} x="31.6" y="31.4" width="134" height="134" hueco="none" /><Escudo className={css.escudo} x="33" y="33" width="134" height="134" hueco="var(--rojo-oscuro)" />
    </svg>
  )
}
