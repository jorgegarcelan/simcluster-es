'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Bandera } from '../diseno/Bandera.jsx'
import { Documento } from '../diseno/Documento.jsx'
import { useVisto } from '../diseno/useVisto.js'
import { Ajeno } from './Ajeno.jsx'
import { Alta } from './Alta.jsx'
import { Hueco } from './Articulo.jsx'
import { ARTICULOS } from './articulos.jsx'
import { Dentro } from './Dentro.jsx'
import { Dnia } from './Dnia.jsx'
import { EnElMapa } from './EnElMapa.jsx'
import { Ficha } from './Ficha.jsx'
import { trae } from './participa.js'
import { quieto } from './sesion.js'
import { Teaser } from './Teaser.jsx'
import { useLista } from './useLista.jsx'
import css from './portada.module.css'

// Dónde va la tela dentro de su lienzo. En el móvil ocupa todo el ancho y se sale un poco; en el ordenador, el lienzo ya es más grande que ella para que quepan las ondas
const tela = (w, h) => w < 700 ? [-w * .02, h * .1, w * 1.1, w * 1.1 / 1.5] : [w * .01, h * .07, w * .965, w * .965 / 1.5]

// ajena: el DNIA de otra persona, en /u/arroba-código
export function Portada({ ajena = null }) {
  const lista = useLista(ajena), lienzo = useRef(null), carne = useRef(null), abre = useVisto(), [todo, ponTodo] = useState(null), [falla, ponFalla] = useState(false)
  // Con trae y no con useParticipa, que también guarda tu sesión: aquí de eso se encarga useLista, y al volver de X se estorbarían
  useEffect(() => { trae('concursos').then(ponTodo, () => ponFalla(true)) }, [])
  const baja = () => lienzo.current.toBlob(b => {
    const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: `dnia-${lista.r.a}.png` }).click()
    setTimeout(() => URL.revokeObjectURL(u), 5000)
  }, 'image/png')
  const inclina = e => { // el DNIA se gira hacia donde está el cursor
    if (e.pointerType !== 'mouse' || quieto()) return
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    carne.current.style.transform = `rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(-y * 14).toFixed(1)}deg)`
  }

  return (
    <main>
      <section className={`${css.estado} ${lista.d.numero ? css.conDnia : ''}`}><div className={css.lienzo}>
        <h1>República <span>del&nbsp;Simcluster</span></h1>
        <Bandera className={css.bandera} caja={tela} />
        <div className={css.dnia} onPointerMove={inclina} onPointerLeave={() => { carne.current.style.transform = '' }}><div ref={carne}><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div></div>
        <div className={css.lista}>
          {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={baja} /> : <>
            {lista.otra && <Ajeno de={lista.otra} conocida={lista.conocida} />}
            {!lista.conocida && <Alta lista={lista} />}
          </>}
        </div>
      </div></section>
      {lista.r && <Ficha lista={lista} />}
      <section className={`mesa ${css.sobre}`}>
        <Documento>
          <div className={css.constitucion} ref={abre}>
            <h2 className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></h2>
            <p className="libro">del Simcluster, a fin de formar un timeline más perfecto, estamos escribiendo una Constitución. Cada hueco lo rellena quien gana su concurso.</p>
            {ARTICULOS.filter(x => x.concurso).map(x => <Hueco key={x.n} x={x} todo={todo} falla={falla} titulo="h3" />)}
            <p className={css.entera}><Link href="/constitucion">Leer la Constitución entera</Link></p>
          </div>
        </Documento>
      </section>
      <EnElMapa />
      <Teaser />
    </main>
  )
}
