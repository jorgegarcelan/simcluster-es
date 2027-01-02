'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { entraDesde } from '../../lib/comun/vuelta.js'
import { Icono } from '../diseno/Icono.jsx'
import { alPanel } from './alPanel.js'
import { apunta, useAvisos } from './avisos.js'
import { useSinAbrir } from './buzon.js'
import { trae } from './participa.js'
import { Retrato } from './Retrato.jsx'
import { useYo } from './sesion.js'
import css from './barra.module.css'

const Menu = lazy(() => import('./Menu.jsx'))

// Las cinco secciones: [cómo se llama, su icono, sus páginas]. La que tiene varias abre su menú, y la que tiene una lleva a ella
export const SECCIONES = [
  ['Panel', 'estado', [['/panel', 'Panel']]],
  ['País', 'mapa', [['/mapa', 'Mapa'], ['/provincias', 'Provincias'], ['/embajadas', 'Embajadas'], ['/gente', 'Gente']]],
  ['Participa', 'firma', [['/concursos', 'Concursos'], ['/ideas', 'Ideas'], ['/citaciones', 'Citaciones'], ['/postales', 'Postales']]],
  ['Estado', 'gobierno', [['/constitucion', 'Constitución'], ['/boletin', 'Boletín Oficial'], ['/barometro', 'Barómetro del CIX']]],
  ['Nosotros', 'gente', [['/hoja-de-ruta', 'Hoja de ruta'], ['/que-es', 'Qué es'], ['/fundadores', 'Fundadores'], ['/marca', 'Marca']]],
]
const actual = (ruta, r) => ruta === r ? 'page' : ruta.startsWith(`${r}/`) ? 'true' : undefined
export const seccionDe = ruta => SECCIONES.find(([, , l]) => l.some(([r]) => actual(ruta, r)))

// En todas las páginas: la bandera, las secciones, cada una con su icono, y tu carné. El menú de cada sección es un popover del navegador: se cierra con Escape o pulsando fuera, y con el ratón se abre al pasar
export function Barra() {
  const ruta = usePathname(), g = useYo(), dentro = !!g?.j, raiz = useRef(null), espera = useRef(0), conRaton = useRef(null), [vistas, ponVistas] = useState([]), nuevos = useAvisos()?.filter(x => x.nuevo).length ?? 0, cartas = useSinAbrir(g)
  const [seccion] = seccionDe(ruta) ?? [], casa = ruta === '/'
  useEffect(() => { if (g !== undefined) trae('concursos', dentro).then(apunta, () => {}) }, [g === undefined, dentro])
  const cierra = () => { clearTimeout(espera.current); for (const m of raiz.current.querySelectorAll(':popover-open')) m.hidePopover() }
  useEffect(cierra, [ruta])
  // Si ya estás en la página pero mirando algo suyo, como una provincia del mapa, hay que cargarla otra vez: Next solo cambiaría la dirección
  const otraVez = r => e => { if (ruta === r && (location.search || location.hash)) { e.preventDefault(); location.assign(r) } }
  const avisos = l => nuevos > 0 && l.some(([r]) => r === '/concursos') && <><span className="oculto">, {nuevos === 1 ? 'un aviso' : `${nuevos} avisos`}</span><b aria-hidden="true">{nuevos}</b></>
  const raton = f => e => { if (e.pointerType === 'mouse' && matchMedia('(min-width:861px)').matches) { clearTimeout(espera.current); espera.current = setTimeout(...f(e.currentTarget)) } }
  const pasa = raton(b => [() => { const m = b.nextElementSibling; if (m?.matches('[popover]:not(:popover-open)')) { conRaton.current = b; m.showPopover() } else if (!m) cierra() }, 90]), sale = raton(() => [cierra, 260]), sigue = raton(() => [() => {}])
  return (
    <header className={css.cabecera} ref={raiz}>
      <div className={css.barra}>
        <Link className={css.casa} href={alPanel(g) ? '/panel' : '/'}><img src="/bandera.svg" width="60" height="40" alt={casa ? 'República del Simcluster' : ''} />{!casa && <span className={css.nombre}>República <span>del Simcluster</span></span>}</Link>
        <nav className={css.secciones} aria-label="Secciones" onPointerLeave={sale}>{SECCIONES.map(([nombre, icono, l]) => {
          const aqui = nombre === seccion, dice = <><Icono de={icono} />{nombre}{avisos(l)}</>, id = `menu-${icono}`
          if (l.length === 1) return <div key={nombre}><Link className={css.seccion} href={l[0][0]} aria-current={aqui ? 'page' : undefined} onNavigate={otraVez(l[0][0])} onPointerEnter={pasa}>{dice}</Link></div>
          return (
            <div key={nombre}>
              <button className={css.seccion} type="button" popoverTarget={id} data-aqui={aqui || undefined} onPointerEnter={pasa} onClick={e => { if (conRaton.current === e.currentTarget && e.detail) e.preventDefault(); conRaton.current = null }}>{dice}</button>
              <div className={css.menu} id={id} popover="auto" role="group" aria-label={nombre} onPointerEnter={sigue} onToggle={e => { if (e.newState === 'open') ponVistas(v => v.includes(nombre) ? v : [...v, nombre]) }}>
                {vistas.includes(nombre) && <Suspense><Menu nombre={nombre} imagen={`/menu/ancha-${CARTA[nombre]}.webp`} paginas={l} actual={r => actual(ruta, r)} cierra={cierra} avisos={r => avisos([[r]])} /></Suspense>}
              </div>
            </div>
          )
        })}</nav>
        {g ? <Link className={css.yo} href="/perfil" aria-current={actual(ruta, '/perfil')} aria-label={`Tu página, @${g.a}${cartas ? cartas === 1 ? ', una carta sin abrir' : `, ${cartas} cartas sin abrir` : ''}`}><i><Retrato de={g} width="32" height="40" />{cartas > 0 && <b aria-hidden="true">{cartas > 99 ? '99+' : cartas}</b>}</i><span>@{g.a}</span></Link>
          : g === null && <a className={`boton ${css.entra}`} href={entraDesde(ruta)}>Entrar con X</a>}
      </div>
    </header>
  )
}
const CARTA = { País: 'pais', Participa: 'participa', Estado: 'estado', Nosotros: 'nosotros' }
