import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { secciones } from '../../lib/comun/equipo.js'
import { llano } from '../../lib/comun/textoDeIdea.js'
import { Icono } from '../diseno/Icono.jsx'
import css from './panel.module.css'

// Ir a una sección escribiendo su nombre, o buscar a alguien. Se abre con el botón o con ⌘K, que fuera de un Mac es Ctrl K. rol: solo salen las que puede ver. seccion: en la que se está
export function Buscador({ rol, seccion }) {
  const [mac, ponMac] = useState(null), [texto, ponTexto] = useState(''), [i, ponI] = useState(0), caja = useRef(null), lista = useRef(null), id = useId(), router = useRouter(), t = texto.trim()
  const abre = () => { if (caja.current.open) return; ponTexto(''); ponI(0); caja.current.showModal() }
  useEffect(() => {
    const esMac = /Mac|iP/.test(navigator.platform); ponMac(esMac) // en un Mac, Ctrl K borra hasta el final del renglón
    const tecla = e => { if (e.key.toLowerCase() === 'k' && (esMac ? e.metaKey : e.ctrlKey) && !e.shiftKey && !e.altKey) { e.preventDefault(); if (caja.current.open) caja.current.close(); else abre() } }
    addEventListener('keydown', tecla); return () => removeEventListener('keydown', tecla)
  }, [])
  useEffect(() => { lista.current?.children[i]?.scrollIntoView({ block: 'nearest' }) }, [i])
  const l = secciones(rol).flatMap(([grupo, l]) => l.map(([ruta, nombre]) => ({ va: `/administracion${ruta && `/${ruta}`}`, nombre, grupo, icono: ruta }))).filter(x => llano(`${x.nombre} ${x.grupo}`).includes(llano(t)))
  if (/^@?\w{1,15}$/.test(t)) l.push({ va: `/administracion/personas?${new URLSearchParams({ busca: t })}`, nombre: `Buscar «${t}» en Personas`, icono: 'busca' })
  // Si ya se está en Personas, lo que se busca allí no cambia con la dirección, y hay que cargarla entera
  const ve = x => { caja.current.close(); if (x.va.includes('?') && seccion === 'personas') location.assign(x.va); else router.push(x.va) }
  const tecla = e => {
    if (e.key === 'Escape') e.stopPropagation() // que no pliegue también el menú
    if (e.key === 'Enter') { e.preventDefault(); if (l[i]) ve(l[i]) }
    const paso = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (paso && l.length) { e.preventDefault(); ponI((i + paso + l.length) % l.length) }
  }
  return <>
    <button className={css.busca} type="button" aria-keyshortcuts={mac === null ? undefined : mac ? 'Meta+K' : 'Control+K'} onClick={abre}><Icono de="busca" />Buscar sección<kbd>{mac === null ? '' : mac ? '⌘K' : 'Ctrl K'}</kbd></button>
    <dialog ref={caja} className={css.buscador} aria-label="Buscar sección" onKeyDown={tecla} onClick={e => { if (e.target === e.currentTarget) caja.current.close() }}>
      <div>
        <input type="text" role="combobox" aria-label="Sección, arroba o número" placeholder="Sección, @arroba o número" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go" aria-expanded={l.length > 0} aria-controls={id} aria-autocomplete="list" aria-activedescendant={l[i] ? `${id}-${i}` : undefined} value={texto} onChange={e => { ponTexto(e.target.value); ponI(0) }} />
        <p role="status" className={l.length ? 'oculto' : css.nada}>{l.length ? '' : 'No hay ninguna sección así.'}</p>
        <ul ref={lista} id={id} role="listbox" aria-label="Secciones" onPointerDown={e => e.preventDefault()}>{l.map((x, j) => <li key={x.va} id={`${id}-${j}`} role="option" aria-selected={j === i} onClick={() => ve(x)}><Icono de={x.icono} />{x.nombre}{x.grupo && <span>{x.grupo}</span>}</li>)}</ul>
      </div>
    </dialog>
  </>
}
