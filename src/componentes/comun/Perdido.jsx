'use client'
import { useEffect } from 'react'
import { Cabecera } from '../diseno/Cabecera.jsx'
import css from './perdido.module.css'
import { refresca, yo } from './sesion.js'

// Lo que sale cuando no hay página: porque no existe o porque se ha roto. titulo: qué ha pasado. children: qué se puede hacer
export function Perdido({ titulo, children }) {
  useEffect(() => { refresca().then(() => { // para que la barra sepa si has entrado
    // La primera vez que alguien del equipo abre /administracion en un navegador, aún no lleva la cookie que hace falta, y acaba de recibirla. Si ya se había recargado, es que esa página no existe
    if (yo()?.rol && location.pathname.startsWith('/administracion') && performance.getEntriesByType('navigation')[0]?.type !== 'reload') location.reload()
  }) }, [])
  return <main className={`mesa ${css.pagina}`}><Cabecera de="nosotros" titulo={titulo}><div className={css.dentro}>{children}</div></Cabecera></main>
}
