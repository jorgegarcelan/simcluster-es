import Link from 'next/link'
import { comoSeLlama, concurso, dinero } from '../../lib/comun/concursos.js'
import { lee } from '../../lib/comun/disenos.js'
import { suyas } from '../../lib/comun/visados.js'
import { Billete, Moneda } from '../comun/Dinero.jsx'
import { firmas, votos } from '../comun/participa.js'
import css from './perfil.module.css'

// Lo que ha presentado, tal cual es: el dinero que ha dibujado, el nombre grabado en la moneda y sus ideas
export function Obra({ g, propio, todo: { concursos = [], ideas = [] } }) {
  const l = concursos.flatMap(({ id, candidaturas }) => suyas(candidaturas, g.a).map(x => ({ ...x, c: concurso(id) }))), sus = suyas(ideas, g.a), va = dinero(concursos); if (!l.length && !sus.length) return null
  return (
    <section className={css.obra} aria-labelledby="obra">
      <h2 id="obra">{propio ? 'Lo que has presentado' : 'Lo que ha presentado'}</h2>
      <ul>
        {l.map(x => { const d = x.c.taller && lee(x.texto); return (
          <li key={x.id} className={d ? css.dinero : css.nombre}><Link href={`/concursos/${x.c.id}`}>
            {d ? <><Billete d={d} nombre={va.nombre} de={g} /><Moneda d={d} nombre={va.nombre} /></> : <Moneda d={va.d} nombre={x.texto} cruz />}
            <span><b>{comoSeLlama(x.c, x.texto)}</b>{x.c.titulo}, {votos(x.votos)}</span>
          </Link></li>
        ) })}
        {sus.map(i => <li key={i.id} className={`hoja ${css.idea}`}><Link href="/ideas"><span className="libro">{i.texto}</span><b>{i.firmas ? firmas(i.firmas) : 'Sin firmas todavía'}</b></Link></li>)}
      </ul>
    </section>
  )
}
