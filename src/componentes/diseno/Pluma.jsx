import { useId } from 'react'
import css from './pluma.module.css'

// La pluma con la que se firma: el plumín dorado con su raja, la boquilla y el cuerpo lacado, con dos anillos. Va dentro de un <svg>, con la punta en el 0,0 y el cuerpo hacia la derecha; mide 384 de largo. gira: cuánto se inclina
export function Pluma({ gira = -40 }) {
  const id = useId(), de = n => `url(#${id}${n})`
  return (
    <g>
      <defs>
        <linearGradient id={`${id}laca`} x1="0" x2="0" y1="0" y2="1"><stop className={css.canto} /><stop className={css.brillo} offset=".17" /><stop className={css.canto} offset=".27" /><stop className={css.laca} offset=".5" /><stop className={css.laca} offset=".82" /><stop className={css.canto} offset="1" /></linearGradient>
        <linearGradient id={`${id}oro`} x1="0" x2="0" y1="0" y2="1"><stop className={css.bronce} /><stop className={css.reflejo} offset=".24" /><stop className={css.oro} offset=".5" /><stop className={css.bronce} offset="1" /></linearGradient>
      </defs>
      <path className={css.cae} transform={`translate(10 16) rotate(${gira})`} d="M0 0C20-4 40-14 64-14L106-19H330C362-19 384-12 384 0C384 12 362 19 330 19H106L64 14C40 14 20 4 0 0Z" />
      <g transform={`rotate(${gira})`}>
        <path fill={de('oro')} d="M0 0C10-3 22-6 34-11C44-15 54-15 66-14V14C54 15 44 15 34 11C22 6 10 3 0 0Z" /><path className={css.raja} d="M2 0H40" /><circle className={css.ojo} cx="41" cy="0" r="2.4" />
        <path fill={de('laca')} d="M62-14C76-13 92-15 106-18V18C92 15 76 13 62 14Z" />
        <path fill={de('laca')} d="M112-20H330C364-20 384-12 384 0C384 12 364 20 330 20H112Z" />
        <path fill={de('oro')} d="M105-20.5H113V20.5H105ZM288-21H293V21H288ZM296-21H304V21H296Z" />
      </g>
    </g>
  )
}
