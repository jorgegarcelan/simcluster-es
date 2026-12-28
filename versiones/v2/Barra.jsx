'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Paginas, PIE, Sesion } from '../piezas.jsx'
import css from './barra.module.css'

// La cabecera de un boletín: la bandera, el nombre y, entre dos filetes, las secciones
export function Barra() {
  const enCasa = usePathname() === '/v2', Nombre = enCasa ? 'h1' : 'p'
  return (
    <header className={`${css.cabecera} ${enCasa ? css.grande : ''}`}>
      <Link className={css.casa} href="/v2"><img src="/bandera.svg" width="132" height="88" alt="" /><Nombre className={css.nombre}>República <span>del&nbsp;Simcluster</span></Nombre></Link>
      <div className={css.secciones}><Paginas base="/v2" css={css} /><Sesion base="/v2" css={css} /></div>
    </header>
  )
}
export const Pie = () => <footer className={css.pie}><p className={css.menos}>{PIE.menos}</p><p className={css.mas}>{PIE.mas}</p></footer>
