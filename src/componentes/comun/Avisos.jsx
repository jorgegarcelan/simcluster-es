import Link from 'next/link'
import { concurso } from '../../lib/comun/concursos.js'
import css from './avisos.module.css'

// Lo que hay de nuevo en los concursos, en notas pegadas. l: los avisos que tocan. enlaza: que lleven a su concurso, y que digan cuál es si no va de lo tuyo
export function Avisos({ l, enlaza, className = '' }) {
  return l.length > 0 && <ul className={`${css.avisos} ${className}`} aria-label="Avisos">{l.map(x => <li key={x.id}>{enlaza ? <Link href={`/concursos/${x.concurso}`}>{!x.suyo && `${concurso(x.concurso).titulo}. `}{x.texto}</Link> : x.texto}</li>)}</ul>
}
