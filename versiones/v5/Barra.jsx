'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { refresca } from '../../componentes/espera/sesion.js'
import { PIE, Sesion } from '../piezas.jsx'
import css from './barra.module.css'

const PAGINAS = [['/v5', 'DNIA'], ['/mapa', 'Mapa'], ['/v5/constitucion', 'Constitución'], ['/v5/fundadores', 'Fundadores'], ['/ideas', 'Ideas'], ['/hoja-de-ruta', 'Hoja de ruta'], ['/que-es', 'Qué es']]

export function Barra() {
  const ruta = usePathname(), enCasa = ruta === '/v5', menu = useRef(null)
  useEffect(() => { if (!enCasa) refresca(); menu.current?.matches(':popover-open') && menu.current.hidePopover() }, [ruta, enCasa])
  return (
    <header className={`${css.barra} ${enCasa ? '' : css.verde}`}>
      <Link className={css.casa} href="/v5"><img src="/bandera.svg" width="60" height="40" alt={enCasa ? 'República del Simcluster' : ''} />{!enCasa && <span>República <span>del Simcluster</span></span>}</Link>
      <button className={css.abre} type="button" popoverTarget="paginas">Menú</button>
      <nav id="paginas" popover="auto" ref={menu} className={css.paginas} aria-label="Páginas">{PAGINAS.map(([r, nombre]) => <Link key={r} href={r} aria-current={ruta === r ? 'page' : undefined}>{nombre}</Link>)}</nav>
      <Sesion base="/v5" css={css} />
    </header>
  )
}

// El pie es el de un documento: las dos líneas que lee la máquina y, debajo, la letra pequeña
const lee = s => s.normalize('NFD').replace(/[^\w ]/g, '').toUpperCase().replace(/ /g, '<').padEnd(40, '<').slice(0, 40)
export function Pie({ pagina }) {
  return (
    <footer className={css.pie}>
      <div className={css.maquina} aria-hidden="true">{[lee(`IDSCES ${pagina}`), lee('SIMCLUSTER ES PLUS ULTRATHINK')].map(l => <p key={l}>{[...l].map((c, i) => <span key={i}>{c}</span>)}</p>)}</div>
      <div className={css.letra}><p>{PIE.menos}</p><p>{PIE.mas}</p></div>
    </footer>
  )
}
