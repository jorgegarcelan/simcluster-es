import { useEffect, useRef, useState } from 'react'
import { imagen } from '../../lib/comun/imagenes.js'
import { quieto } from '../comun/sesion.js'
import css from './galeria.module.css'

// Las imágenes de una candidatura, enteras y en filas de la misma altura. Al pulsar una se ve grande. destacada: la primera, más grande que las demás
export function Galeria({ x, destacada }) {
  const [mira, ponMira] = useState(null), [rotas, ponRotas] = useState([]), l = x.imagenes.filter(n => !rotas.includes(n)).map(imagen); if (!l.length) return null
  const baja = l.reduce((s, i) => s + (i.width / i.height) ** -.5, 0) / l.length
  return <>
    <ul className={`${css.galeria} ${destacada ? css.destacada : ''}`} data-son={destacada ? undefined : Math.min(l.length, 3)} style={{ '--baja': baja.toFixed(3) }}>{l.map((i, n) => (
      <li key={i.src} style={{ '--forma': (i.width / i.height).toFixed(3) }}><button type="button" onClick={() => ponMira(n)} aria-label={`Ver grande la imagen ${n + 1} de «${x.texto}»`}><img {...i} alt="" loading="lazy" decoding="async" onError={() => ponRotas(r => [...r, i.src.split('/').at(-1)])} /></button></li>
    ))}</ul>
    {mira !== null && <Visor x={x} l={l} desde={mira} cierra={() => ponMira(null)} />}
  </>
}

// Las imágenes en grande, en una tira que se pasa con el dedo, con las flechas o con los botones
function Visor({ x, l, desde, cierra }) {
  const caja = useRef(null), tira = useRef(null), [va, ponVa] = useState(desde), fin = l.length - 1
  useEffect(() => { caja.current.showModal(); tira.current.scrollLeft = desde * tira.current.clientWidth }, [])
  const pasa = n => { const t = tira.current; t.scrollTo({ left: Math.max(0, Math.min(fin, va + n)) * t.clientWidth, behavior: quieto() ? 'instant' : 'smooth' }) }
  const tecla = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); pasa(n) } }
  return (
    <dialog ref={caja} className={`noche ${css.visor}`} aria-label={`Las imágenes de «${x.texto}»`} onClose={cierra} onKeyDown={tecla}>
      <div className={css.cabeza}>
        <p><b>{x.texto}</b> de @{x.a}</p>
        <button className="redondo" type="button" aria-label="Cerrar" onClick={() => caja.current.close()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </div>
      <ul ref={tira} className={css.tira} tabIndex={-1} onScroll={e => ponVa(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} onClick={e => { if (e.target.tagName !== 'IMG') caja.current.close() }}>
        {l.map((i, n) => <li key={i.src}><img {...i} alt={`Imagen ${n + 1} de «${x.texto}»`} /></li>)}
      </ul>
      {fin > 0 && <div className={css.pie}>
        <button className="redondo" type="button" aria-label="La anterior" disabled={va <= 0} onClick={() => pasa(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6L8.5 12L14.5 18" /></svg></button>
        <p role="status">{va + 1} de {l.length}</p>
        <button className="redondo" type="button" aria-label="La siguiente" disabled={va >= fin} onClick={() => pasa(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6L15.5 12L9.5 18" /></svg></button>
      </div>}
    </dialog>
  )
}
