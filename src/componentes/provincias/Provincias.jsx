'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { num } from '../../lib/comun/panel.js'
import { enOrden } from '../../lib/comun/provincia.js'
import { PROVINCIAS, rutaDe } from '../../lib/comun/provincias.js'
import { refresca, useYo } from '../comun/sesion.js'
import { Silueta } from '../mapa/Silueta.jsx'
import panel from '../panel/panel.module.css'
import css from './provincias.module.css'

export const personas = n => n === 1 ? 'una persona' : `${num(n)} personas`

// Las 52, primero donde más gente vive. hay: cuánta en cada una
export function Provincias({ hay }) {
  const g = useYo(); useEffect(() => { refresca() }, [])
  const l = enOrden(hay), con = l.filter(x => x.n), sin = l.filter(x => !x.n)
  const lista = l => <ol className={css.cartas}>{l.map(({ p, n, puesto }) => (
    <li key={p}><Link href={rutaDe(p)} prefetch={false} className={`${n ? '' : css.vacia} ${g?.p === p ? css.mia : ''}`}>
      <Silueta p={p} className={css.silueta} />
      <span><b>{PROVINCIAS[p][1]}</b><span>{n ? `${n === 1 ? 'Vive' : 'Viven'} ${personas(n)}` : 'Se busca a alguien'}</span></span>
      {n > 0 && <em><span className="oculto">Puesto </span>{puesto}</em>}
    </Link></li>
  ))}</ol>
  return (
    <main className={`mesa ${panel.pagina}`}>
      <div className={panel.cabeza}><h1>Provincias</h1><p>{con.length ? sin.length ? `${con.length} con gente y ${sin.length} por estrenar` : 'Hay gente en las 52' : 'Las 52 están por estrenar'}</p></div>
      {con.length > 0 && lista(con)}
      {sin.length > 0 && <>
        <div className={panel.rotulo}><h2>Por estrenar</h2><p>Cada una la estrena la primera persona que llega.</p></div>
        {lista(sin)}
      </>}
    </main>
  )
}
