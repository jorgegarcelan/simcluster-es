'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Paginas, PIE, Sesion } from '../piezas.jsx'
import css from './barra.module.css'

// La cabecera del DNIA, en todas las páginas: la bandera, el nombre y, a la derecha, qué documento es
export function Cabecera({ antes, que, titulo }) {
  const enCasa = usePathname() === '/v3', Nombre = enCasa ? 'h1' : 'p', Que = enCasa ? 'p' : 'h1'
  return (
    <header>
      <div className={css.cabecera}>
        <Link className={css.casa} href="/v3"><img src="/bandera.svg" width="174" height="116" alt="" /><Nombre>República <span>del&nbsp;Simcluster</span></Nombre></Link>
        <Que className={css.que} aria-label={titulo}>{antes && <span>{antes}</span>}{que}</Que>
      </div>
      <p className={css.micro} aria-hidden="true">{'PLUSULTRATHINK'.repeat(40)}</p>
      <div className={css.secciones}><Paginas base="/v3" css={css} /><Sesion base="/v3" css={css} /></div>
    </header>
  )
}

const lee = s => s.normalize('NFD').replace(/[^\w ]/g, '').toUpperCase().replace(/ /g, '<').padEnd(40, '<').slice(0, 40)
export function Pie({ pagina }) {
  return (
    <footer className={css.pie}>
      <div className={css.maquina} aria-hidden="true">{[lee(`IDSCES ${pagina}`), lee('SIMCLUSTER ES PLUS ULTRATHINK')].map(l => <p key={l}>{[...l].map((c, i) => <span key={i}>{c}</span>)}</p>)}</div>
      <div className={css.letra}><p>{PIE.menos}</p><p>{PIE.mas}</p></div>
    </footer>
  )
}

// La roseta del papel de seguridad, con la misma fórmula que la del DNIA
export function Roseta({ k = 29, d = .28, clase }) {
  const p = Array.from({ length: 1401 }, (_, i) => { const t = i / 1400 * Math.PI * 14, r = 500 * (.72 + d * Math.cos(k * t / 7)); return `${(500 + r * Math.cos(t)).toFixed(1)} ${(500 + r * Math.sin(t)).toFixed(1)}` }).join('L')
  return <svg className={clase} viewBox="0 0 1000 1000" aria-hidden="true"><path d={`M${p}`} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" /></svg>
}
