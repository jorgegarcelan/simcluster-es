'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { refresca } from '../../componentes/espera/sesion.js'
import { PIE, Sesion } from '../piezas.jsx'
import css from './barra.module.css'

const PAGINAS = [['/v4', 'DNIA'], ['/mapa', 'Mapa'], ['/v4/constitucion', 'Constitución'], ['/v4/fundadores', 'Fundadores'], ['/v4/ideas', 'Ideas'], ['/hoja-de-ruta', 'Hoja de ruta'], ['/que-es', 'Qué es']]

export function Barra() {
  const ruta = usePathname(), enCasa = ruta === '/v4'
  useEffect(() => { if (/constitucion|fundadores/.test(ruta)) refresca() }, [ruta])
  return (
    <header className={css.barra}>
      <Link className={css.casa} href="/v4"><img src="/bandera.svg" width="72" height="48" alt={enCasa ? 'República del Simcluster' : ''} />{!enCasa && <span>República <span>del Simcluster</span></span>}</Link>
      <nav className={css.paginas} aria-label="Páginas">{PAGINAS.map(([r, nombre]) => <Link key={r} href={r} aria-current={ruta === r ? 'page' : undefined}>{nombre}</Link>)}</nav>
      <Sesion base="/v4" css={css} />
    </header>
  )
}
export const Pie = () => <footer className={css.pie}><p className={css.menos}><span>{PIE.menos}</span></p><p className={css.mas}><span>{PIE.mas}</span></p></footer>
