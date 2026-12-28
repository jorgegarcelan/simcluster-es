'use client'
import { useEffect, useRef } from 'react'
import { grabado } from '../../lib/comun/grabado.js'
import { Firma } from '../v4/Papel.jsx'
import css from './sello.module.css'

const TINTAS = ['#0b5a3c', '#a51828', '#2a1a10', '#1b2f6e']
// Un sello de correos: el papel dentado, el retrato grabado, su número y su firma
export function Sello({ a, n, grande, fecha }) {
  const hueco = useRef(null), tinta = TINTAS[(n - 1) % 4]
  useEffect(() => {
    const cv = grabado(a, { w: grande ? 360 : 230, h: grande ? 400 : 256, tinta, paso: grande ? 3.4 : 3 })
    cv.setAttribute('aria-hidden', 'true'); hueco.current.replaceChildren(cv)
  }, [a, grande, tinta])
  return (
    <div className={`${css.sello}`} style={{ '--tinta': tinta }} aria-hidden="true">
      <div className={css.papel}>
        <div className={css.marco}>
          <p className={css.correos}><span>Correos</span><span>Simcluster</span></p>
          <div className={css.retrato} ref={hueco} />
          <p className={css.pie}><b>{n}</b><span className={css.firma}><Firma a={a} talla={100} /></span></p>
        </div>
        {fecha && <Matasellos fecha={fecha} />}
      </div>
    </div>
  )
}

function Matasellos({ fecha }) {
  return (
    <svg className={css.matasellos} viewBox="0 0 260 130" aria-hidden="true">
      <defs><path id="aro" d="M65 65m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0" /></defs>
      <g fill="none" stroke="currentColor" strokeWidth="2.6"><circle cx="65" cy="65" r="60" /><circle cx="65" cy="65" r="35" strokeWidth="1.6" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${[117, 124, 125, 124, 117][i]} ${35 + i * 15}q16 -12 32 0t32 0t32 0t32 0`} />)}</g>
      <text fill="currentColor"><textPath href="#aro" startOffset="25%" textAnchor="middle">Localhost</textPath></text>
      <text x="65" y="61" textAnchor="middle" fill="currentColor">{fecha[0]}</text><text x="65" y="80" textAnchor="middle" fill="currentColor">{fecha[1]}</text>
    </svg>
  )
}
