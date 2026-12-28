'use client'
import Link from 'next/link'
import { Dnia } from '../../componentes/espera/Dnia.jsx'
import { useLista } from '../../componentes/espera/useLista.jsx'
import { Dentro, Ficha, Fuera, Teaser, useDescarga } from '../piezas.jsx'
import { Cabecera, Pie, Roseta } from './Barra.jsx'
import css from './portada.module.css'

export function Portada() {
  const lista = useLista(null), [lienzo, baja] = useDescarga(lista)
  return (
    <>
      <Cabecera antes="Coming soon" que="2027" titulo="Coming soon 2027" />
      <main className={css.papel}>
        <Roseta clase={css.roseta} />
        <div className={css.portada}>
          <div className={css.dnia}><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div>
          {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={baja} css={css} /> : <Fuera lista={lista} css={css} />}
          {lista.r && <Ficha lista={lista} css={css} />}
          <Teaser css={css}><Link href="/mapa">Mira quién vive en cada provincia</Link></Teaser>
        </div>
      </main>
      <Pie pagina="REPUBLICA DEL SIMCLUSTER 2027" />
    </>
  )
}
