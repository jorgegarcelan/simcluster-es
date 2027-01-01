import { useId } from 'react'
import css from './buril.module.css'

// El buril, la herramienta que da nombre a la letra: la barra de acero cortada en rombo, la virola de latón y el mango de madera, plano por debajo para que ruede poco. Va dentro de un <svg>, con la punta en el 0,0 y el mango hacia la derecha; mide 612 de largo. gira: cuánto se inclina. alza: de 0, que es grabando, a 1, en el aire
export function Buril({ gira = -50, alza = 0 }) {
  const id = useId(), de = n => `url(#${id}${n})`
  return (
    <g className={css.buril}>
      <defs>
        <linearGradient id={`${id}cara`} x1="0" x2="1" y1="0" y2="0"><stop className={css.brillo} /><stop className={css.claro} offset=".16" /><stop className={css.acero} offset=".55" /><stop className={css.claro} offset=".82" /><stop className={css.acero} offset="1" /></linearGradient>
        <linearGradient id={`${id}canto`} x1="0" x2="1" y1="0" y2="0"><stop className={css.acero} /><stop className={css.hondo} offset=".5" /><stop className={css.acero} offset=".86" /><stop className={css.hondo} offset="1" /></linearGradient>
        <linearGradient id={`${id}laton`} x1="0" x2="0" y1="0" y2="1"><stop className={css.oro} /><stop className={css.reflejo} offset=".24" /><stop className={css.oro} offset=".46" /><stop className={css.bronce} offset="1" /></linearGradient>
        <linearGradient id={`${id}madera`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-72" y2="38"><stop className={css.canela} /><stop className={css.veta} offset=".38" /><stop className={css.caoba} offset=".74" /><stop className={css.sombra} offset="1" /></linearGradient>
      </defs>
      <path className={css.cae} transform={`translate(${14 + 46 * alza} ${20 + 70 * alza}) rotate(${gira})`} d="M0 0L58-22H318L350-24C368-27 384-46 412-46C438-46 452-64 492-68C560-74 610-46 612-4C613 24 596 37 570 37L420 27C392 26 372 20 350 16L318 12H60Z" />
      <g transform={`translate(${26 * alza} ${-44 * alza}) rotate(${gira})`}>
        <path fill={de('cara')} d="M56-22H326V-5H38Z" /><path fill={de('canto')} d="M38-5H326V12H60L0 0Z" /><path className={css.arista} d="M40-5H320" />
        <path className={css.corte} d="M0 0L22-18L58-22L38-5Z" /><path className={css.raja} d="M0 0L38-5L58-22" />
        <path fill={de('madera')} d="M348-22C368-26 384-46 412-46C438-46 452-64 492-68C560-74 610-46 612-4C613 24 596 37 570 37L420 27C392 26 372 20 348 15Z" />
        <path className={css.vetas} d="M366-14C420-34 486-40 590-30M362-6C420-18 500-20 604-8M364 4C430-2 510 0 604 10M392 14C450 10 520 14 594 24M470-52C510-60 552-52 584-36" />
        <path className={css.barniz} d="M416-34C444-36 460-52 494-56C534-60 566-48 584-30" />
        <path fill={de('laton')} d="M316-27Q318-29 322-29H346Q352-29 352-24V17Q352 21 346 21H322Q318 21 316 19Z" /><path className={css.aros} d="M325-28V20M343-28V20" />
      </g>
    </g>
  )
}
// La viruta que levanta, enroscada. x, y: de dónde sale. hacia: a dónde va el buril, en grados. n: de 0 a 1, cuánta ha salido ya
export function Viruta({ x, y, hacia, n, className = '' }) {
  if (n < .04) return null
  // Una cinta que se cierra sobre sí misma: por fuera va ancha y por dentro acaba en punta
  const R = 8 + 15 * n, vueltas = Math.PI * (.7 + 1.5 * n), P = Array.from({ length: 30 }, (_, i) => { const q = i / 29, a = Math.PI + vueltas * q, r = R * (1 - .5 * q); return [R + r * Math.cos(a), r * Math.sin(a) * .7, (3.4 + 3.6 * n) * Math.sin(Math.PI * (.12 + .88 * q)) ** .7] })
  const lado = k => P.map(([a, b, g]) => [a, b + k * g].map(v => v.toFixed(1)).join(' ')), d = `M${[...lado(1), ...lado(-1).reverse()].join('L')}Z`
  return <g className={`${css.viruta} ${className}`} transform={`translate(${x} ${y}) rotate(${hacia})`}><path transform="translate(3 5)" d={d} /><path d={d} /><path d={`M${lado(0).join('L')}`} /></g>
}
