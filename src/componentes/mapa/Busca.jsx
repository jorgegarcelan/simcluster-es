import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { embajada, sitio } from '../../lib/comun/embajadas.js'
import { Retrato } from '../comun/Retrato.jsx'
import { halla } from './halla.js'
import { largo, nombre } from './provinciasDelMapa.js'
import css from './busca.module.css'

// Buscar en el mapa. Es un cuadro con sugerencias: se baja con las flechas, se elige con Intro y se cierra con Escape. elige: recibe la provincia y, si se ha buscado a alguien, su arroba o, si es una embajada, su país
export function Busca({ gente, por, elige }) {
  const [texto, ponTexto] = useState(''), [abierta, ponAbierta] = useState(false), [i, ponI] = useState(-1), id = useId(), lista = useRef(null)
  const l = useMemo(() => abierta ? halla(texto, gente ?? []) : [], [abierta, texto, gente])
  useEffect(() => { lista.current?.children[i]?.scrollIntoView({ block: 'nearest' }) }, [i])
  const abre = () => { if (!abierta) { ponAbierta(true); ponI(-1) } }, cierra = () => { ponAbierta(false); ponI(-1) }
  const va = x => { cierra(); ponTexto(''); elige(x.p, x.g?.a, x.e) }
  const tecla = e => {
    if (e.key === 'Escape') { if (abierta) { e.stopPropagation(); cierra() } else ponTexto('') }
    if (e.key === 'Enter' && abierta) { e.preventDefault(); const x = l[i] ?? (texto.trim() && l[0]); if (x) va(x) }
    const paso = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!paso) return
    e.preventDefault(); if (!abierta) abre(); else if (l.length) ponI(j => (j + paso + l.length + (j < 0 && paso < 0)) % l.length)
  }
  return (
    <div className={css.busca}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5" /><path d="M15 15L21 21" /></svg>
      <input type="text" role="combobox" aria-label="Busca una provincia, una embajada o una arroba" placeholder="Provincia, país o @arroba" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search"
        aria-expanded={abierta} aria-controls={id} aria-autocomplete="list" aria-activedescendant={i >= 0 ? `${id}-${i}` : undefined}
        value={texto} onChange={e => { ponTexto(e.target.value); abre(); ponI(-1) }} onClick={abre} onKeyDown={tecla} onBlur={cierra} />
      <p role="status" className={abierta && texto.trim() && !l.length ? css.nada : 'oculto'}>{abierta && texto.trim() && (l.length ? `${l.length === 1 ? 'Sale uno' : `Salen ${l.length}`}.` : 'No hay ninguna provincia, embajada ni arroba así.')}</p>
      <ul ref={lista} id={id} role="listbox" aria-label="Lo que se ha encontrado" hidden={!l.length} onPointerDown={e => e.preventDefault()}>
        {l.map((x, j) => (
          <li key={x.g ? `@${x.g.a}` : x.e ?? x.p} id={`${id}-${j}`} role="option" aria-selected={j === i} onClick={() => va(x)}>
            {x.g && <Retrato de={x.g} width="28" height="35" />}
            <span><b>{x.g ? `@${x.g.a}` : x.e ? embajada(x.e) : largo(x.p)}</b>{x.e ? <span>Embajada</span> : nombre(x.p) !== largo(x.p) && <span>{sitio(x.p, x.g?.e) ?? nombre(x.p)}</span>}</span>
            {!x.g && <span className={css.cuantas}>{x.n ?? por.get(x.p)?.length ?? 'Vacía'}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
