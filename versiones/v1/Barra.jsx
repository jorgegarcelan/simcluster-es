'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Paginas, PIE, Sesion } from '../piezas.jsx'
import css from './barra.module.css'

export function Barra() {
  const enCasa = usePathname() === '/v1'
  return (
    <header className={css.barra}>
      <Link className={css.casa} href="/v1"><img src="/bandera.svg" width="72" height="48" alt={enCasa ? 'República del Simcluster' : ''} />{!enCasa && <span>República <span>del Simcluster</span></span>}</Link>
      <Paginas base="/v1" css={css} />
      <Sesion base="/v1" css={css} />
    </header>
  )
}
export const Pie = () => <footer className={css.pie}><p className={css.menos}><span>{PIE.menos}</span></p><p className={css.mas}><span>{PIE.mas}</span></p></footer>
