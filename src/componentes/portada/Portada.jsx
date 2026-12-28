'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { dinero } from '../../lib/comun/concursos.js'
import { Billete, Moneda } from '../comun/Dinero.jsx'
import { guarda } from '../comun/guarda.js'
import { inclina } from '../comun/inclina.js'
import { trae } from '../comun/participa.js'
import { Hueco } from '../constitucion/Articulo.jsx'
import { ARTICULOS } from '../constitucion/articulos.jsx'
import { Bandera } from '../diseno/Bandera.jsx'
import { Documento } from '../diseno/Documento.jsx'
import { useVisto } from '../diseno/useVisto.js'
import { Alta } from './Alta.jsx'
import { Dentro } from './Dentro.jsx'
import { Dnia } from './Dnia.jsx'
import { EnElMapa } from './EnElMapa.jsx'
import { useLista } from './useLista.jsx'
import css from './portada.module.css'

// Dónde va la tela dentro de su lienzo. En el móvil ocupa todo el ancho y se sale un poco; en el ordenador, el lienzo ya es más grande que ella para que quepan las ondas
const tela = (w, h) => w < 700 ? [-w * .02, h * .1, w * 1.1, w * 1.1 / 1.5] : [w * .01, h * .07, w * .965, w * .965 / 1.5]

export function Portada() {
  const lista = useLista(null), lienzo = useRef(null), abre = useVisto(), [todo, ponTodo] = useState(null), [falla, ponFalla] = useState(false)
  // Con trae y no con useParticipa, que también guarda tu sesión: aquí de eso se encarga useLista, y al volver de X se estorbarían
  useEffect(() => { trae('concursos').then(ponTodo, () => ponFalla(true)) }, [])
  const { nombre, d, de } = useMemo(() => dinero(todo?.concursos), [todo])

  return (
    <main>
      <section className={`${css.estado} ${lista.d.numero ? css.conDnia : ''}`}><div className={css.lienzo}>
        <h1>República <span>del&nbsp;Simcluster</span></h1>
        <Bandera className={css.bandera} caja={tela} />
        <div className={css.dnia} {...inclina}><div><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div></div>
        <div className={css.lista}>
          {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={() => guarda(lienzo.current, `dnia-${lista.r.a}`)} /> : <Alta lista={lista} />}
        </div>
      </div></section>
      <section className={`mesa ${css.sobre}`}>
        <Documento>
          <div className={css.constitucion} ref={abre}>
            <h2 className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></h2>
            <p className="libro">del Simcluster, a fin de formar un timeline más perfecto, estamos escribiendo una Constitución. Cada hueco lo rellena quien gana su concurso.</p>
            {ARTICULOS.filter(x => x.concurso).map(x => <Hueco key={x.n} x={x} todo={todo} falla={falla} titulo="h3" />)}
            {de && <Link className={css.dinero} href="/concursos/diseno" aria-label={`El dinero de @${de.a}, que va ganando`}><Billete d={d} nombre={nombre} de={de} aria-hidden="true" /><Moneda d={d} nombre={nombre} aria-hidden="true" /></Link>}
            <p className={css.entera}><Link href="/constitucion">Leer la Constitución entera</Link></p>
          </div>
        </Documento>
      </section>
      <EnElMapa yo={lista.r?.a} />
    </main>
  )
}
