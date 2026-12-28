'use client'
import { useEffect, useId, useRef } from 'react'
import { grabado } from '../../lib/comun/grabado.js'
import { color } from './color.js'
import { Firma } from './Firma.jsx'
import css from './sello.module.css'

const TINTAS = ['--verde', '--rojo', '--sepia', '--boli']
const carga = src => new Promise((bien, mal) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => bien(i); i.onerror = mal; i.src = src })

// Un sello de correos: el papel dentado, el retrato grabado, su número y su firma. foto: su dirección; sin ella, o si no carga, sale una figura. fecha: con ella lleva matasellos, [día y mes, año]
export function Sello({ a, n, foto, grande, fecha }) {
  const hueco = useRef(null), tinta = TINTAS[(n - 1) % TINTAS.length]
  useEffect(() => {
    let vale = true
    const pinta = foto => { const cv = grabado(a, { w: grande ? 360 : 230, h: grande ? 400 : 256, tinta: color(tinta), paso: grande ? 3.4 : 3, foto }); hueco.current.replaceChildren(cv) }
    if (foto) carga(foto).then(i => { if (vale) pinta(i) }).catch(() => { if (vale) pinta() }); else pinta()
    return () => { vale = false }
  }, [a, foto, grande, tinta])
  return (
    <div className={css.sello} style={{ '--impreso': `var(${tinta})` }} aria-hidden="true">
      <div className={css.papel}>
        <div className={css.marco}>
          <p className={css.correos}><span>Correos</span><span>Simcluster</span></p>
          <div className={css.retrato} ref={hueco} />
          <p className={css.pie}><b>{n}</b><span className={css.nombre}><Firma a={a} className={css.firma} /></span></p>
        </div>
        {fecha && <Matasellos fecha={fecha} />}
      </div>
    </div>
  )
}

function Matasellos({ fecha: [dia, ano] }) {
  const aro = useId()
  return (
    <svg className={css.matasellos} viewBox="0 0 260 130">
      <defs><path id={aro} d="M65 65m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0" /></defs>
      <g fill="none" stroke="currentColor" strokeWidth="2.6"><circle cx="65" cy="65" r="60" /><circle cx="65" cy="65" r="35" strokeWidth="1.6" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${[117, 124, 125, 124, 117][i]} ${35 + i * 15}q16 -12 32 0t32 0t32 0t32 0`} />)}</g>
      <text fill="currentColor"><textPath href={`#${aro}`} startOffset="25%" textAnchor="middle">Localhost</textPath></text>
      <text x="65" y="61" textAnchor="middle" fill="currentColor">{dia}</text><text x="65" y="80" textAnchor="middle" fill="currentColor">{ano}</text>
    </svg>
  )
}
