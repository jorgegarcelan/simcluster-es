'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { Icono } from '../diseno/Icono.jsx'
import { alPanel } from './alPanel.js'
import { apunta, useAvisos } from './avisos.js'
import { trae } from './participa.js'
import { Retrato } from './Retrato.jsx'
import { useYo } from './sesion.js'
import css from './barra.module.css'

// Las cinco secciones: [cómo se llama, su icono, sus páginas]. Pulsar una lleva a la primera de las suyas, y las demás salen a su lado
export const SECCIONES = [
  ['Panel', 'estado', [['/panel', 'Panel']]],
  ['País', 'mapa', [['/mapa', 'Mapa'], ['/provincias', 'Provincias'], ['/embajadas', 'Embajadas'], ['/gente', 'Gente']]],
  ['Participa', 'voto', [['/concursos', 'Concursos'], ['/ideas', 'Ideas'], ['/citaciones', 'Citaciones']]],
  ['Estado', 'gobierno', [['/constitucion', 'Constitución'], ['/boletin', 'Boletín Oficial']]],
  ['Nosotros', 'bandera', [['/que-es', 'Qué es'], ['/hoja-de-ruta', 'Hoja de ruta'], ['/fundadores', 'Fundadores'], ['/marca', 'Marca']]],
]
const actual = (ruta, r) => ruta === r ? 'page' : ruta.startsWith(`${r}/`) ? 'true' : undefined
export const seccionDe = ruta => SECCIONES.find(([, , l]) => l.some(([r]) => actual(ruta, r)))

// En todas las páginas, en un renglón: la bandera, las secciones, con la tuya desplegada, y tu carné. En el móvil, las secciones van abajo, a mano, y las páginas de la tuya, arriba: por eso salen dos veces, y el CSS enseña una
export function Barra() {
  const ruta = usePathname(), g = useYo(), dentro = !!g?.j, lista = useRef(null), nuevos = useAvisos()?.filter(x => x.nuevo).length ?? 0
  const [seccion, , paginas] = seccionDe(ruta) ?? []
  useEffect(() => { if (g !== undefined) trae('concursos', dentro).then(apunta, () => {}) }, [g === undefined, dentro])
  useEffect(() => { const l = lista.current, a = l?.querySelector('[aria-current]'); if (a) l.scrollLeft = a.offsetLeft - (l.clientWidth - a.offsetWidth) / 2 }, [ruta, nuevos > 0]) // en un móvil estrecho pueden no caber, y se arrastran. El número de avisos llega después, y las empuja
  // Si ya estás en la página pero mirando algo suyo, como una provincia del mapa, hay que cargarla otra vez: Next solo cambiaría la dirección
  const otraVez = r => e => { if (ruta === r && (location.search || location.hash)) { e.preventDefault(); location.assign(r) } }
  const avisos = l => nuevos > 0 && l.some(([r]) => r === '/concursos') && <><span className="oculto">, {nuevos === 1 ? 'un aviso' : `${nuevos} avisos`}</span><b aria-hidden="true">{nuevos}</b></>
  const varias = paginas?.length > 1 && paginas.map(p => <Link key={p[0]} href={p[0]} aria-current={actual(ruta, p[0])} onNavigate={otraVez(p[0])}>{p[1]}{avisos([p])}</Link>)
  const casa = ruta === '/' // ahí el fondo es papel, y el nombre ya está en grande
  return (
    <header className={`${css.cabecera} ${casa ? css.papel : ''}`}>
      <div className={css.barra}>
        <Link className={css.casa} href={alPanel(g) ? '/panel' : '/'}><img src="/bandera.svg" width="60" height="40" alt={casa ? 'República del Simcluster' : ''} />{!casa && <span className={css.nombre}>República <span>del Simcluster</span></span>}</Link>
        <nav className={css.secciones} aria-label="Secciones">{SECCIONES.map(([nombre, icono, l]) => {
          const abierta = nombre === seccion, a = <Link key={nombre} href={l[0][0]} aria-current={abierta ? varias ? 'true' : 'page' : undefined} onNavigate={otraVez(l[0][0])}><i><Icono de={icono} /></i>{nombre}{avisos(l)}</Link>
          return abierta && varias ? <div key={nombre} className={css.abierta}>{a}<nav aria-label={nombre}>{varias}</nav></div> : a
        })}</nav>
        {g ? <Link className={css.yo} href="/perfil" aria-current={actual(ruta, '/perfil')} aria-label={`Tu perfil, @${g.a}`}><Retrato de={g} width="32" height="40" /><span>@{g.a}</span></Link>
          : g === null && <a className={`boton ${casa ? 'hueco' : ''} ${css.entra}`} href="/api/x">Entrar con X</a>}
      </div>
      {varias && <nav className={css.paginas} aria-label={seccion} ref={lista}>{varias}</nav>}
    </header>
  )
}
