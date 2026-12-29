'use client'
import { useEffect } from 'react'
import { Titular } from '../diseno/Titular.jsx'
import css from './perdido.module.css'
import { refresca } from './sesion.js'

// Lo que sale cuando no hay página: porque no existe o porque se ha roto. titulo: qué ha pasado. children: qué se puede hacer
export function Perdido({ titulo, children }) {
  useEffect(() => { refresca() }, []) // para que la barra sepa si has entrado
  return <main className={`mesa ${css.pagina}`}><Titular>{titulo}</Titular><div className={css.dentro}>{children}</div></main>
}
