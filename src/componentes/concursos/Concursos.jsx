'use client'
import Link from 'next/link'
import { cierra, CONCURSOS, DESPUES, primera } from '../../lib/comun/concursos.js'
import { useParticipa, votos } from '../comun/participa.js'
import css from './concursos.module.css'

// Todos los concursos, con cómo va cada uno
export function Concursos() {
  const { todo, falla, pide } = useParticipa('concursos')
  return (
    <main className={css.pagina}>
      <h1>Concursos</h1>
      <p className={css.entrada}>Lo que le falta al país lo propone y lo vota su gente. Lo que gana se usa.</p>
      {falla && <p role="status" className={css.falla}>No se ha podido cargar cómo van. <button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
      <ul className={css.carteles}>{CONCURSOS.map(c => <Cartel key={c.id} c={c} de={todo?.concursos.find(x => x.id === c.id)} />)}</ul>
      <div className={css.resto}>
        <section>
          <h2>Los que vienen</h2>
          <ul>{DESPUES.map(d => <li key={d}>{d}</li>)}</ul>
          <p><Link href="/ideas?etapa=concursos">Di cuál abrimos antes o propón otro</Link></p>
        </section>
        <section>
          <h2>Las reglas</h2>
          <ul>
            <li>Hay que haber entrado con X.</li>
            <li>Cada persona presenta una candidatura y tiene un voto en cada concurso. No puede votar la suya.</li>
            <li>El voto es secreto, y se puede cambiar hasta que se cierre.</li>
            <li>Gana la más votada. Si hay empate, la que se presentó antes.</li>
          </ul>
        </section>
      </div>
    </main>
  )
}

function Cartel({ c, de }) {
  const l = de?.candidaturas ?? [], cerrado = de && !de.abierto, salen = cerrado ? [primera(c, l)].filter(Boolean) : l.slice(0, 3)
  return (
    <li className={`${css.cartel} ${cerrado ? css.cerrado : ''}`}>
      <p className={css.plazo}>{cerrado ? 'Se cerró el' : 'Hasta el'} {cierra(c)}</p>
      <h2>{c.titulo}</h2>
      <p>{c.que} {c.gana}</p>
      {de && (salen.length ? <ol>{salen.map(x => <li key={x.texto}><b>{x.texto}</b><span>{x.votos === undefined ? 'Ha ganado' : votos(x.votos)}</span></li>)}</ol> : <p className={css.nadie}>{!cerrado ? 'No se ha presentado nadie todavía.' : l.length ? 'Se cerró sin votos.' : 'No se presentó nadie.'}</p>)}
      <p className={css.ir}><Link className="boton" href={`/concursos/${c.id}`} aria-label={`${cerrado ? 'Ver cómo quedó' : 'Presentarse o votar'}: ${c.titulo}`}>{cerrado ? 'Ver cómo quedó' : 'Presentarse o votar'}</Link>{l.length > 1 && <span>{l.length} candidaturas</span>}</p>
    </li>
  )
}
