import Link from 'next/link'
import { concurso, esDinero } from '../../lib/comun/concursos.js'
import { suyas } from '../../lib/comun/visados.js'
import { Dinero } from '../comun/Dinero.jsx'
import { firmas, votos } from '../comun/participa.js'
import css from './perfil.module.css'

// Lo que ha presentado, tal cual es: el dinero que propone, lo de los demás concursos y sus ideas
export function Obra({ g, propio, todo: { concursos = [], ideas = [] } }) {
  const l = concursos.flatMap(({ id, candidaturas }) => suyas(candidaturas, g.a).map(x => ({ ...x, c: concurso(id) }))), sus = suyas(ideas, g.a); if (!l.length && !sus.length) return null
  return (
    <section className={css.obra} aria-labelledby="obra">
      <h2 id="obra">{propio ? 'Lo que has presentado' : 'Lo que ha presentado'}</h2>
      <ul>
        {l.map(x => x.imagenes || esDinero(x.c) ? (
          <li key={x.id} className={x.imagenes ? css.dinero : css.nombre}><Link href={`/concursos/${x.c.id}`}>
            <Dinero x={x} aria-hidden="true" />
            <span><b>{x.texto}</b>{x.c.titulo}, {votos(x.votos)}</span>
          </Link></li>
        ) : <li key={x.id} className={`hoja ${css.idea}`}><Link href={`/concursos/${x.c.id}`}><span className="libro">{x.texto}</span><b>{x.c.titulo}, {votos(x.votos)}</b></Link></li>)}
        {sus.map(i => <li key={i.id} className={`hoja ${css.idea}`}><Link href="/ideas"><span className="libro">{i.texto}</span><b>{i.firmas ? firmas(i.firmas) : 'Sin firmas todavía'}</b></Link></li>)}
      </ul>
    </section>
  )
}
