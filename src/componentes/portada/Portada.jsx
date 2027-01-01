'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { dinero } from '../../lib/comun/concursos.js'
import { ARTICULOS } from '../../lib/comun/constitucion.js'
import { Dinero } from '../comun/Dinero.jsx'
import { guarda } from '../comun/guarda.js'
import { inclina } from '../comun/inclina.js'
import { trae } from '../comun/participa.js'
import { Hueco } from '../constitucion/Articulo.jsx'
import { TEXTOS } from '../constitucion/articulos.jsx'
import { Bandera } from '../diseno/Bandera.jsx'
import { Documento } from '../diseno/Documento.jsx'
import { Piel } from '../diseno/Piel.jsx'
import { useVisto } from '../diseno/useVisto.js'
import { LISA } from '../jura/cartera.js'
import { Ahora } from './Ahora.jsx'
import { Alta } from './Alta.jsx'
import { Dentro } from './Dentro.jsx'
import { Dnia } from './Dnia.jsx'
import { EnElMapa } from './EnElMapa.jsx'
import { useLista } from './useLista.jsx'
import css from './portada.module.css'

// Dónde va la tela dentro de su lienzo. En el móvil ocupa todo el ancho y se sale un poco; en el ordenador, el lienzo ya es más grande que ella para que quepan las ondas
const tela = (w, h) => w < 700 ? [-w * .02, h * .1, w * 1.1, w * 1.1 / 1.5] : [w * .01, h * .07, w * .965, w * .965 / 1.5]

export function Portada() {
  const lista = useLista(null), lienzo = useRef(null), abre = useVisto(), [todo, ponTodo] = useState(null), [falla, ponFalla] = useState(false), [pais, ponPais] = useState(null), [ideas, ponIdeas] = useState(null), [sinPais, ponSinPais] = useState(false)
  // Con trae y no con useParticipa, que también guarda tu sesión: aquí de eso se encarga useLista, y al volver de X se estorbarían
  useEffect(() => { trae('concursos').then(ponTodo, () => ponFalla(true)); trae('panel').then(ponPais, () => ponSinPais(true)); trae('ideas').then(r => ponIdeas(r.ideas), () => ponIdeas([])) }, [])
  // A quien acaba de entrar con X y no ha dicho dónde vive se le lleva a la toma de posesión, que se lo pide y le da el cargo. Solo al llegar: si dice que ahora no, aquí está lo que le falta
  const [viene, ponViene] = useState(false), { replace } = useRouter(), alla = viene && !!lista.r?.sitio
  useEffect(() => { if (lista.entrando) ponViene(true) }, [lista.entrando]); useEffect(() => { if (alla) replace('/jura') }, [alla])
  const va = dinero(todo?.concursos)

  return (
    <main>
      <section className={`noche ${css.estado} ${lista.d.numero ? css.conDnia : ''}`}><div className={css.lienzo}>
        <h1>República <span>del&nbsp;Simcluster</span></h1>
        <Bandera className={css.bandera} caja={tela} />
        <div className={`${css.dnia} ${lista.r ? '' : css.anonima}`} {...inclina}><div>{lista.r ? <Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /> : <Link className={css.cartera} href="/jura" aria-label="Tomar posesión: tu cartera está sin nombre"><Piel tapa={LISA} cerrada className={css.piel} /></Link>}</div></div>
        <div className={css.lista}>
          {lista.r && !alla ? <Dentro key={lista.r.a} lista={lista} baja={() => guarda(lienzo.current, `dnia-${lista.r.a}`)} /> : <Alta lista={alla ? { ...lista, entrando: true } : lista} />}
        </div>
      </div></section>
      {!sinPais && <Ahora pais={pais} ideas={ideas} concursos={todo?.concursos ?? (falla ? [] : null)} g={lista.r} />}
      <section className={`noche ${css.sobre}`}>
        <Documento>
          <div className={css.constitucion} ref={abre}>
            <div>
              <h2 className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></h2>
              <p className="libro">del Simcluster, a fin de formar un timeline más perfecto, estamos escribiendo una Constitución. Cada hueco lo rellena quien gana su concurso.</p>
            </div>
            <div className={css.articulos}>
              {ARTICULOS.filter(x => TEXTOS[x.id].concurso).map(x => <Hueco key={x.id} x={{ ...x, ...TEXTOS[x.id] }} todo={todo} falla={falla} titulo="h3" />)}
            </div>
            <div className={css.debajo}>
              {va && <Link className={css.dinero} href="/concursos/moneda" aria-label={`El dinero de @${va.a}, que va ganando`}><Dinero x={va} aria-hidden="true" /></Link>}
              <p className={css.entera}><Link href="/constitucion">Leer la Constitución entera</Link></p>
            </div>
          </div>
        </Documento>
      </section>
      <EnElMapa gente={pais?.gente} falla={sinPais} yo={lista.r?.a} />
    </main>
  )
}
