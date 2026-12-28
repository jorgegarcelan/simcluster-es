'use client'
import Link from 'next/link'
import { Dnia } from '../../componentes/espera/Dnia.jsx'
import { useLista } from '../../componentes/espera/useLista.jsx'
import { Dentro, Ficha, Fuera, Teaser, useDescarga } from '../piezas.jsx'
import { Pie } from './Barra.jsx'
import css from './portada.module.css'

export function Portada() {
  const lista = useLista(null), [lienzo, baja] = useDescarga(lista)
  return (
    <>
      <main>
        <div className={css.cartel}>
          <h1>República <span>del&nbsp;Simcluster</span></h1>
          {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={baja} css={css} /> : <Fuera lista={lista} css={css} />}
          <div className={css.dnia}><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div>
        </div>
        <div className={css.banda}>
          {lista.r && <Ficha lista={lista} css={css} />}
          <Teaser css={css}><Link href="/mapa">Mira quién vive en cada provincia</Link></Teaser>
        </div>
      </main>
      <Pie />
    </>
  )
}
