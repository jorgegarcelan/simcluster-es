'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Retrato } from './Retrato.jsx'
import { cierraSesion, useYo } from './sesion.js'
import css from './barra.module.css'

// La dirección, el nombre y, si no cabe en el móvil, otro más corto
const PAGINAS = [['/', 'DNIA'], ['/mapa', 'Mapa'], ['/concursos', 'Concursos'], ['/ideas', 'Ideas'], ['/hoja-de-ruta', 'Hoja de ruta', 'Ruta'], ['/que-es', 'Qué es']]

// Arriba, en todas las páginas. En la portada el nombre ya está en grande, así que solo va la bandera
export function Barra() {
  const ruta = usePathname(), g = useYo(), conNombre = PAGINAS.some(([r]) => r !== '/' && (r === ruta || ruta.startsWith(`${r}/`)))
  return (
    <header className={css.barra}>
      <Link className={css.casa} href="/"><img src="/bandera.svg" width="60" height="40" alt={conNombre ? '' : 'República del Simcluster'} />{conNombre && <span>República <span>del Simcluster</span></span>}</Link>
      <nav className={css.paginas} aria-label="Páginas">
        {PAGINAS.map(([r, nombre, corto]) => <Link key={r} href={r} aria-current={ruta === r || r !== '/' && ruta.startsWith(`${r}/`) ? 'page' : undefined}>{corto ? <><span className={css.largo}>{nombre}</span><span className={css.corto}>{corto}</span></> : nombre}</Link>)}
      </nav>
      {g ? <Perfil key={g.a} g={g} /> : g === null && <a className={`boton hueco ${css.entra}`} href="/api/x">Entrar con X</a>}
    </header>
  )
}

function Perfil({ g }) {
  const [abierto, abre] = useState(false), [estado, ponEstado] = useState(''), caja = useRef(null), boton = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const fuera = e => { if (!caja.current?.contains(e.target)) abre(false) }, tecla = e => { if (e.key === 'Escape') { abre(false); boton.current.focus() } }
    document.addEventListener('pointerdown', fuera); document.addEventListener('focusin', fuera); document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('focusin', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])
  const cierra = async () => { ponEstado('cerrando'); if (!await cierraSesion()) ponEstado('mal') } // si va bien, este menú desaparece

  return (
    <div className={css.perfil} ref={caja}>
      <button ref={boton} type="button" aria-label={`Tu perfil, @${g.a}`} aria-expanded={abierto} aria-controls="perfil" onClick={() => { abre(!abierto); ponEstado('') }}>
        <Retrato de={g} width="32" height="40" /><span>@{g.a}</span>
        <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
      <div id="perfil" className={css.menu} hidden={!abierto}>
        <p><b>@{g.a}</b>Número {g.n} en la lista</p>
        <p>{g.k?.[0] ?? 'Sin cargo todavía'}</p>
        <Link href="/" onClick={() => abre(false)}>Mi DNIA</Link>
        {g.j ? <button className="enlace" type="button" disabled={estado === 'cerrando'} onClick={cierra}>Cerrar sesión</button> : <a href="/api/x">Entrar con X</a>}
        <p role="status">{estado === 'mal' && 'No se ha podido cerrar. Prueba otra vez.'}</p>
      </div>
    </div>
  )
}
