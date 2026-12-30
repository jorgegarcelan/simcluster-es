'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { alPanel } from './alPanel.js'
import { apunta, useAvisos } from './avisos.js'
import { trae } from './participa.js'
import { Retrato } from './Retrato.jsx'
import { useYo } from './sesion.js'
import css from './barra.module.css'

const PAGINAS = [['/panel', 'Panel'], ['/mapa', 'Mapa'], ['/constitucion', 'Constitución'], ['/concursos', 'Concursos'], ['/ideas', 'Ideas'], ['/fundadores', 'Fundadores'], ['/hoja-de-ruta', 'Hoja de ruta'], ['/que-es', 'Qué es']]
const actual = (ruta, r) => ruta === r ? 'page' : ruta.startsWith(`${r}/`) ? 'true' : undefined

// Arriba, en todas las páginas: las pestañas de un archivador. La de la página en la que estás queda por delante
export function Barra() {
  const ruta = usePathname(), g = useYo(), dentro = !!g?.j, lista = useRef(null), nuevos = useAvisos()?.filter(x => x.nuevo).length ?? 0
  useEffect(() => { if (g !== undefined) trae('concursos', dentro).then(apunta, () => {}) }, [g === undefined, dentro])
  useEffect(() => { const l = lista.current, a = l.querySelector('[aria-current]'); if (a) l.scrollLeft = a.offsetLeft - (l.clientWidth - a.offsetWidth) / 2 }, [ruta, nuevos > 0]) // en el móvil no caben todas y se arrastran. El número de avisos llega después, y las empuja
  // Si ya estás en la página pero mirando algo suyo, como una provincia, hay que cargarla otra vez: Next solo cambiaría la dirección
  const casa = ruta === '/' // ahí el nombre ya está en grande
  return (
    <header className={css.barra}>
      <Link className={css.casa} href={alPanel(g) ? '/panel' : '/'}><img src="/bandera.svg" width="60" height="40" alt={casa ? 'República del Simcluster' : ''} />{!casa && <span>República <span>del Simcluster</span></span>}</Link>
      <nav className={css.paginas} aria-label="Páginas" ref={lista}>{PAGINAS.map(([r, nombre]) => (
        <Link key={r} href={r} aria-current={actual(ruta, r)} onNavigate={e => { if (ruta === r && (location.search || location.hash)) { e.preventDefault(); location.assign(r) } }}>{nombre}{r === '/concursos' && nuevos > 0 && <><span className="oculto">, {nuevos === 1 ? 'un aviso' : `${nuevos} avisos`}</span><b aria-hidden="true">{nuevos}</b></>}</Link>
      ))}</nav>
      {g ? <Link className={css.yo} href="/perfil" aria-current={actual(ruta, '/perfil')} aria-label={`Tu perfil, @${g.a}`}><Retrato de={g} width="32" height="40" /><span>@{g.a}</span></Link>
        : g === null && <a className={`boton ${casa ? 'hueco' : ''} ${css.entra}`} href="/api/x">Entrar con X</a>}
    </header>
  )
}
