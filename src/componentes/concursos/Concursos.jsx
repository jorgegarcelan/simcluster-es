'use client'
import Link from 'next/link'
import { useMemo } from 'react'
import { cierra, comoSeLlama, CONCURSOS, DESPUES, dinero, primera } from '../../lib/comun/concursos.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { Billete, Moneda } from '../comun/Dinero.jsx'
import { useParticipa, votos } from '../comun/participa.js'
import { Documento } from '../diseno/Documento.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Titular } from '../diseno/Titular.jsx'
import css from './concursos.module.css'

// Todos los concursos, con cómo va cada uno
export function Concursos() {
  const { g, todo, falla, pide } = useParticipa('concursos'), va = useMemo(() => dinero(todo?.concursos), [todo]), avisos = useAvisosAqui().filter(x => x.que !== 'abierto') // que hay concursos ya lo dice la página
  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>Concursos</Titular>
      <p className={css.entrada}>Lo que le falta al país lo propone y lo vota su gente. Lo que gana se usa, y se escribe en la <Link href="/constitucion">Constitución</Link>.</p>
      {falla && <p role="status" className={css.falla}>No se ha podido cargar cómo van. <button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
      <ul className={css.bandos}>{CONCURSOS.map(c => <Bando key={c.id} c={c} de={todo?.concursos.find(x => x.id === c.id)} va={va} yo={g} avisos={avisos.filter(x => x.concurso === c.id)} />)}</ul>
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

// Una convocatoria: cómo queda el dinero con lo que va primero, qué se pide y hasta cuándo. Al cerrarse lleva el lacre. va: lo que dice dinero(). yo: quién mira, que sale en el billete mientras no haya otra cara
function Bando({ c, de, va, yo, avisos }) {
  const l = de?.candidaturas ?? [], cerrado = de && !de.abierto, salen = cerrado ? [primera(c, l)].filter(Boolean) : l.slice(0, 3)
  return (
    <Documento as="li" className={`${css.bando} ${c.taller ? css.ancho : ''}`}>
      <div className={css.dentro}>
        <h2>{c.titulo}</h2>
        <div className={css.dibujo}>{c.taller ? <Billete d={va.d} nombre={va.nombre} de={va.de ?? yo} /> : <Moneda d={va.d} nombre={va.nombre} cruz />}</div>
        <p className={`libro ${css.pide}`}>{c.que} {c.gana}</p>
        {de && (salen.length ? <ol className={cerrado ? css.resultado : ''}>{salen.map(x => <li key={x.texto}><b className={cerrado ? 'libro' : 'lapiz'}>{comoSeLlama(c, x.texto)}</b><span>{x.votos === undefined ? 'Ha ganado' : votos(x.votos)}</span></li>)}</ol> : <p className={css.nadie}>{!cerrado ? 'No se ha presentado nadie todavía.' : l.length ? 'Se cerró sin votos.' : 'No se presentó nadie.'}</p>)}
        <div className={css.plazo}>
          <p>{cerrado ? 'Se cerró el' : 'Se vota hasta el'} {cierra(c)}.{l.length > 1 && ` ${cerrado ? 'Hubo' : 'Hay'} ${l.length} candidaturas.`}</p>
          <Link className="boton" href={`/concursos/${c.id}`} aria-label={`${cerrado ? 'Ver cómo quedó' : 'Presentarse o votar'}: ${c.titulo}`}>{cerrado ? 'Ver cómo quedó' : 'Presentarse o votar'}</Link>
        </div>
        {cerrado && <Lacre className={css.lacre} />}
        <Avisos l={avisos} className={css.avisos} />
      </div>
    </Documento>
  )
}
