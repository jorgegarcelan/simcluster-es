import { useMemo } from 'react'
import { Piel } from '../diseno/Piel.jsx'
import { BAJO, CUERPO, FORRO, tapa } from './cartera.js'
import css from './cartera.module.css'

// La cartera del cargo: el cuerpo, con su asa, y la solapa, que gira. Sin cargo, está sin grabar. Con children está abierta, y es lo que lleva dentro
// Lo que dice el cuero lo tiene que decir también quien la pone: aquí es un dibujo
export function Cartera({ cargo, children, className = '' }) {
  const abierta = !!children, solapa = useMemo(() => tapa(cargo), [cargo])
  return (
    <div className={`${css.cartera} ${className}`} data-abierta={abierta || undefined} data-grabada={!!cargo || undefined}>
      {abierta ? <><div className={css.dentro}>{children}</div><Piel tapa={BAJO} cerrada={false} className={css.bajo} /></> : <Piel tapa={CUERPO} cerrada className={css.cuerpo} />}
      <span className={css.solapa} aria-hidden="true"><Piel tapa={solapa} cerrada={!abierta} className={css.haz} />{abierta && <Piel tapa={FORRO} cerrada={false} className={css.reves} />}</span>
    </div>
  )
}
