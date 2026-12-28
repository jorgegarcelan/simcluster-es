'use client'
import Link from 'next/link'
import { useRef } from 'react'
import { Dnia } from '../../componentes/espera/Dnia.jsx'
import { useParticipa } from '../../componentes/espera/participa.js'
import { quieto } from '../../componentes/espera/sesion.js'
import { useLista } from '../../componentes/espera/useLista.jsx'
import { Dentro, Ficha, Fuera, Teaser, useDescarga } from '../piezas.jsx'
import { Hueco } from './Articulo.jsx'
import { Bandera } from './Bandera.jsx'
import { Pie } from './Barra.jsx'
import { Orla } from './Orla.jsx'
import { Mapa } from './Mapa.jsx'
import { useVisto } from './useVisto.js'
import css from './portada.module.css'

// En el móvil la bandera ocupa todo el ancho y se sale un poco; en el ordenador, el lienzo ya es más grande que la tela para que quepan las ondas
const tela = (w, h) => w < 700 ? [-w * .02, h * .1, w * 1.1, w * 1.1 / 1.5] : [w * .01, h * .07, w * .965, w * .965 / 1.5]

export function Portada() {
  const lista = useLista(null), [lienzo, baja] = useDescarga(lista), { todo } = useParticipa('concursos'), carnet = useRef(null), titulo = useVisto()
  const inclina = e => { // el DNIA se gira hacia donde está el cursor
    if (e.pointerType !== 'mouse' || quieto()) return
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    carnet.current.style.transform = `rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(-y * 14).toFixed(1)}deg)`
  }
  return (
    <>
      <main>
        <section className={`${css.estado} ${lista.r ? css.conDnia : ''}`}><div className={css.lienzo}>
          <h1>República <span>del&nbsp;Simcluster</span></h1>
          <Bandera className={css.bandera} papel="#f1ecd9" caja={tela} />
          <div className={css.dnia} onPointerMove={inclina} onPointerLeave={() => { carnet.current.style.transform = '' }}><div ref={carnet}><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div></div>
          {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={baja} css={css} /> : <Fuera lista={lista} css={css} />}
        </div></section>
        {lista.r && <Ficha lista={lista} css={css} />}
        <section className={css.mesa}>
          <div className="titulo" ref={titulo}><Orla />
            <div className={css.constitucion}>
              <h2 className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></h2>
              <p className="caslon">del Simcluster, a fin de formar un timeline más perfecto, estamos escribiendo una Constitución. Cada hueco lo rellena quien gana su concurso.</p>
              <Hueco id="moneda" todo={todo} titulo="h3" />
              <Hueco id="lema" todo={todo} titulo="h3" />
              <p className={css.entera}><Link href="/v5/constitucion">Leer la Constitución entera</Link></p>
            </div>
          </div>
        </section>
        <Mapa />
        <Teaser css={css} cartel="/cartel.jpg"><h2>El teaser</h2><p>Dura 36 segundos y no hay voz.</p></Teaser>
      </main>
      <Pie pagina="REPUBLICA DEL SIMCLUSTER 2027" />
    </>
  )
}
