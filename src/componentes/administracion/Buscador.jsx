import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { domicilio } from '../../lib/comun/embajadas.js'
import { secciones } from '../../lib/comun/equipo.js'
import { llano } from '../../lib/comun/textoDeIdea.js'
import { Retrato } from '../comun/Retrato.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { esta } from './Cosa.jsx'
import { enDireccion, halla } from './quienes.js'
import { useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const CABEN = 6 // las personas que salen. Si hay más, el último renglón las abre en su sección

// Ir a una sección o a la ficha de alguien escribiendo lo que se sepa: su arroba, su número, su cargo o dónde vive. Se abre con el botón o con ⌘K, que fuera de un Mac es Ctrl K. rol: solo salen las secciones que puede ver
export function Buscador({ rol }) {
  const [mac, ponMac] = useState(null), [texto, ponTexto] = useState(''), [i, ponI] = useState(0), [abierto, ponAbierto] = useState(false), caja = useRef(null), lista = useRef(null), id = useId(), router = useRouter(), t = texto.trim()
  const { r, falla } = useTrae(abierto && 'personas'), abre = () => { if (caja.current.open) return; ponTexto(''); ponI(0); ponAbierto(true); caja.current.showModal() }
  useEffect(() => {
    const esMac = /Mac|iP/.test(navigator.platform); ponMac(esMac) // en un Mac, Ctrl K borra hasta el final del renglón
    const tecla = e => { if (e.key.toLowerCase() === 'k' && (esMac ? e.metaKey : e.ctrlKey) && !e.shiftKey && !e.altKey) { e.preventDefault(); if (caja.current.open) caja.current.close(); else abre() } }
    addEventListener('keydown', tecla); return () => removeEventListener('keydown', tecla)
  }, [])
  useEffect(() => { lista.current?.children[i]?.scrollIntoView({ block: 'nearest' }) }, [i])
  const l = secciones(rol).flatMap(([grupo, l]) => l.map(([ruta, nombre]) => ({ va: `/administracion${ruta && `/${ruta}`}`, nombre, grupo, icono: ruta }))).filter(x => llano(`${x.nombre} ${x.grupo}`).includes(llano(t)))
  // Primero, si es justo su arroba o su número. Una letra suelta la tiene casi todo el mundo
  const justo = g => +(String(g.n) === t || llano(g.a) === llano(t.replace(/^@/, ''))), gente = t && (t.length > 1 || /\d/.test(t)) ? halla(r?.personas ?? [], t).toSorted((x, y) => justo(y) - justo(x)) : []
  l.push(...gente.slice(0, CABEN).map(g => ({ va: `/administracion/personas/${g.n}`, nombre: `@${g.a}`, grupo: g.k && (String(g.n) === t || esta(t, g.a, g.k)) ? g.k : domicilio(g.p, g.e), g }))) // al lado, su cargo o, si ha salido por eso, dónde vive
  if (gente.length > CABEN) l.push({ va: `/administracion/personas${enDireccion({ busca: t })}`, nombre: `Ver las ${gente.length} personas`, icono: 'busca' })
  // Si ya se está en Personas, lo que se busca allí no cambia con la dirección, y hay que cargarla entera
  const ve = x => { caja.current.close(); if (x.va.includes('?') && location.pathname === '/administracion/personas') location.assign(x.va); else router.push(x.va) }
  const tecla = e => {
    if (e.key === 'Escape') e.stopPropagation() // que no pliegue también el menú
    if (e.key === 'Enter') { e.preventDefault(); if (l[i]) ve(l[i]) }
    const paso = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (paso && l.length) { e.preventDefault(); ponI((i + paso + l.length) % l.length) }
  }
  return <>
    <button className={css.busca} type="button" aria-keyshortcuts={mac === null ? undefined : mac ? 'Meta+K' : 'Control+K'} onClick={abre}><Icono de="busca" /><span>Buscar</span><kbd>{mac === null ? '' : mac ? '⌘K' : 'Ctrl K'}</kbd></button>
    <dialog ref={caja} className={css.buscador} aria-label="Buscar" onKeyDown={tecla} onClose={() => ponAbierto(false)} onClick={e => { if (e.target === e.currentTarget) caja.current.close() }}>
      <div>
        <input type="text" role="combobox" aria-label="Persona, cargo, provincia o sección" placeholder="Persona, cargo, provincia o sección" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go" aria-expanded={l.length > 0} aria-controls={id} aria-autocomplete="list" aria-activedescendant={l[i] ? `${id}-${i}` : undefined} value={texto} onChange={e => { ponTexto(e.target.value); ponI(0) }} />
        <p role="status" className={l.length ? 'oculto' : css.nada}>{l.length ? '' : falla ? 'No se ha podido buscar entre las personas. Cierra y prueba otra vez.' : r ? 'No hay nada así.' : 'Buscando…'}</p>
        <ul ref={lista} id={id} role="listbox" aria-label="Lo que hay" onPointerDown={e => e.preventDefault()}>{l.map((x, j) => <li key={x.va} id={`${id}-${j}`} role="option" aria-selected={j === i} onClick={() => ve(x)}>{x.g ? <Retrato de={x.g} width="32" height="40" /> : <Icono de={x.icono} />}{x.nombre}{x.grupo && <span>{x.grupo}</span>}</li>)}</ul>
      </div>
    </dialog>
  </>
}
