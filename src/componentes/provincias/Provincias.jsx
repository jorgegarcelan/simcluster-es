'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { num } from '../../lib/comun/panel.js'
import { enOrden } from '../../lib/comun/provincia.js'
import { PROVINCIAS, rutaDe } from '../../lib/comun/provincias.js'
import { refresca, useYo } from '../comun/sesion.js'
import { Silueta } from '../mapa/Silueta.jsx'
import { Cabecera } from '../diseno/Cabecera.jsx'
import panel from '../panel/panel.module.css'
import css from './provincias.module.css'

const frase = l => new Intl.ListFormat('es').format(l)
export const personas = n => n === 1 ? 'una persona' : `${num(n)} personas`

// Las 52, primero donde más gente vive. hay: cuánta en cada una. estrenadas: las que ya ha estrenado alguien, que pueden haberse quedado vacías
export function Provincias({ hay, estrenadas }) {
  const g = useYo(); useEffect(() => { refresca() }, [])
  const l = enOrden(hay), con = l.filter(x => x.n), ya = new Set(estrenadas), solas = l.filter(x => !x.n && ya.has(x.p)), sin = l.filter(x => !x.n && !ya.has(x.p))
  const lista = l => <ol className={`${panel.tablero} ${css.cartas} ${l[0].n ? '' : css.vacias}`}>{l.map(({ p, n, puesto }) => (
    <li key={p}><Link href={rutaDe(p)} prefetch={false} className={`${n ? '' : css.vacia} ${g?.p === p ? css.mia : ''}`}>
      <Silueta p={p} className={css.silueta} />
      <span><b>{PROVINCIAS[p][1]}</b>{n > 0 && <span>{n === 1 ? 'Vive' : 'Viven'} {personas(n)}</span>}</span>
      {n > 0 && <em><span className="oculto">Puesto </span>{puesto}.º</em>}
    </Link></li>
  ))}</ol>
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="pais" titulo="Provincias" dice={con.length === 52 ? 'Hay gente en las 52' : sin.length === 52 ? 'Las 52 están por estrenar' : frase([`${con.length} con gente`, solas.length && `${solas.length} sin nadie ahora`, sin.length && `${sin.length} por estrenar`].filter(Boolean))} />
      {con.length > 0 && lista(con)}
      {solas.length > 0 && <>
        <div className={panel.rotulo}><h2>Sin nadie ahora</h2><p>Se estrenaron y se han quedado vacías.</p></div>
        {lista(solas)}
      </>}
      {sin.length > 0 && <>
        <div className={panel.rotulo}><h2>Por estrenar</h2><p>Cada una la estrena la primera persona que llega.</p></div>
        {lista(sin)}
      </>}
    </main>
  )
}
