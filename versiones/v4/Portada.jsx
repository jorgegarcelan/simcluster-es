'use client'
import Link from 'next/link'
import { Dnia } from '../../componentes/espera/Dnia.jsx'
import { useLista } from '../../componentes/espera/useLista.jsx'
import { Dentro, Ficha, Fuera, Teaser, useDescarga } from '../piezas.jsx'
import { Articulo } from './Articulo.jsx'
import { Pie } from './Barra.jsx'
import css from './portada.module.css'

export function Portada() {
  const lista = useLista(null), [lienzo, baja] = useDescarga(lista)
  return (
    <>
      <main>
        <div className={`titular ${css.nombre}`}><h1>República <span>del&nbsp;Simcluster</span></h1></div>
        <div className="pliego">
          <div className={css.primera}>
            {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={baja} css={css} /> : (
              <div className={css.abre}>
                <p className={css.nosotros}><span className="gotica">Nosotros, <span>la&nbsp;gente</span></span> <span className="caslon">del Simcluster, a fin de formar un timeline más perfecto, fundamos esta República.</span></p>
                <Fuera lista={lista} css={css} />
              </div>
            )}
            <div className={css.dnia}><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div>
          </div>
          {lista.r && <Ficha lista={lista} css={css} />}
          <section className={css.faltan}>
            <h2>La Constitución está a medias</h2>
            <p>Cada hueco lo rellena quien gana su concurso. <Link href="/v4/constitucion">Léela entera</Link></p>
            <Articulo cual="moneda" /><Articulo cual="lema" />
          </section>
        </div>
        <Teaser css={css}><Link href="/mapa">Mira quién vive en cada provincia</Link></Teaser>
      </main>
      <Pie />
    </>
  )
}
