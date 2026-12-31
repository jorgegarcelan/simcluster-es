'use client'
import { useEffect, useRef } from 'react'
import { grabado } from '../../lib/comun/grabado.js'
import { color } from './color.js'
import { Firma } from './Firma.jsx'
import css from './sello.module.css'

const TINTAS = ['--verde', '--rojo', '--sepia', '--boli']
const carga = src => new Promise((bien, mal) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => bien(i); i.onerror = mal; i.src = src })

// Un sello de correos: el papel dentado, el retrato grabado, su número y su firma. foto: su dirección; sin ella, o si no carga, sale una figura
export function Sello({ a, n, foto }) {
  const hueco = useRef(null), tinta = TINTAS[(n - 1) % TINTAS.length]
  useEffect(() => {
    // Se graba casi al tamaño en que se ve: al encoger uno grande, las líneas se emborronan
    let vale = true
    const pinta = foto => { const cv = grabado(a, { w: 108, h: 120, tinta: color(tinta), paso: 2.4, escala: devicePixelRatio > 1 ? 2 : 1, foto }); hueco.current.replaceChildren(cv) }
    if (foto) carga(foto).then(i => { if (vale) pinta(i) }).catch(() => { if (vale) pinta() }); else pinta()
    return () => { vale = false }
  }, [a, foto, tinta])
  return (
    <div className={css.sello} style={{ '--impreso': `var(${tinta})` }} aria-hidden="true">
      <div className={css.papel}>
        <div className={css.marco}>
          <p className={css.correos}>Simcluster</p>
          <div className={css.retrato} ref={hueco} />
          <p className={css.pie}><b>{n}</b><span className={css.nombre}><Firma a={a} className={css.firma} /></span></p>
        </div>
      </div>
    </div>
  )
}
