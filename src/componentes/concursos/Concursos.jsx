'use client'
import Link from 'next/link'
import { reglas } from '../../lib/comun/bases.js'
import { cierra, concurso, CONCURSOS, cuandoSeVota, enOrden, esDinero, primera, sePresenta } from '../../lib/comun/concursos.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { Dinero } from '../comun/Dinero.jsx'
import { useParticipa, votos } from '../comun/participa.js'
import { Documento } from '../diseno/Documento.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Titular } from '../diseno/Titular.jsx'
import { Galeria } from './Galeria.jsx'
import { Siguiente } from './Siguiente.jsx'
import css from './concursos.module.css'

// Todos los concursos, con cómo va cada uno. l: su fecha y si están abiertos, para que salgan ya en orden mientras llega cómo van
export function Concursos({ l }) {
  const { todo, falla, pide } = useParticipa('concursos'), avisos = useAvisosAqui().filter(x => x.que !== 'abierto') // que hay concursos ya lo dice la página
  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>Concursos</Titular>
      <p className={css.entrada}>Lo que le falta al país lo propone y lo vota su gente. Lo que gana se usa, y se escribe en la <Link href="/constitucion">Constitución</Link>.</p>
      {falla && <p role="status" className={css.falla}>No se ha podido cargar cómo van. <button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
      <ul className={css.bandos}>{enOrden(todo?.concursos ?? l ?? CONCURSOS).map(c => <Bando key={c.id} c={concurso(c.id, todo?.concursos ?? l)} de={todo?.concursos.find(x => x.id === c.id)} avisos={avisos.filter(x => x.concurso === c.id)} />)}</ul>
      <Siguiente />
      <section className={css.reglas}>
        <h2>Las reglas</h2>
        <ul>{reglas().map(r => <li key={r}>{r}</li>)}</ul>
      </section>
    </main>
  )
}

// Una convocatoria: cómo es lo que va primero, si se puede enseñar, qué se pide y hasta cuándo. Al cerrarse lleva el lacre, y si se aplaza, el tampón
function Bando({ c, de, avisos }) {
  const l = de?.candidaturas ?? [], cerrado = de && !de.abierto, va = primera(c, l), salen = cerrado ? [va].filter(Boolean) : l.slice(0, 3)
  const verbo = cerrado ? 'Ver cómo quedó' : !c.espera ? 'Presentarse o votar' : !sePresenta(c) ? 'Ver las bases' : l.length ? 'Ver las candidaturas' : 'Presentarse'
  return (
    <Documento as="li">
      <div className={css.dentro}>
        <h2>{c.titulo}</h2>
        {(va?.imagenes || esDinero(c)) && <div className={css.dibujo}>{va?.imagenes ? <Galeria x={va} destacada /> : <Dinero x={va} />}</div>}
        <div className={css.convoca}>
          <p className={`libro ${css.pide}`}>{c.que} {c.gana}</p>
          {de && (salen.length ? <ol className={cerrado ? css.resultado : ''}>{salen.map(x => <li key={x.texto}><b className={cerrado ? 'libro' : 'lapiz'}>{x.texto}</b><span>{x.votos === undefined ? 'Ha ganado' : votos(x.votos)}</span></li>)}</ol> : sePresenta(c) && <p className={css.nadie}>{!cerrado ? 'No se ha presentado nadie todavía.' : l.length ? 'Se cerró sin votos.' : 'No se presentó nadie.'}</p>)}
          <div className={css.plazo}>
            {c.espera && c.aplazado && <p className="tampon">Aplazado</p>}
            <p>{!de ? ' ' : c.espera ? cuandoSeVota(c) : `${cerrado ? 'Se cerró el' : 'Se vota hasta el'} ${cierra(c)}.`}{l.length > 1 && ` ${cerrado ? 'Hubo' : 'Hay'} ${l.length} candidaturas.`}</p>
            <Link className="boton" href={`/concursos/${c.id}`} aria-label={`${verbo}: ${c.titulo}`}>{verbo}</Link>
          </div>
        </div>
        {cerrado && <Lacre className={css.lacre} />}
        <Avisos l={avisos} className={css.avisos} />
      </div>
    </Documento>
  )
}
