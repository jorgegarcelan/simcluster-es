import Link from 'next/link'
import { concurso, esDinero, rutaDe } from '../../lib/comun/concursos.js'
import { suyas } from '../../lib/comun/visados.js'
import { Dinero } from '../comun/Dinero.jsx'
import { firmas, votos } from '../comun/participa.js'
import { Icono } from '../diseno/Icono.jsx'
import { Parte } from '../panel/piezas.jsx'
import css from './perfil.module.css'

// Lo que ha presentado, tal cual es: el dinero que propone, lo de los demás concursos y sus ideas
// falla: no se ha podido cargar
export function Obra({ g, propio, falla, todo: { concursos, ideas } }) {
  const l = (concursos ?? []).flatMap(({ id, candidaturas }) => suyas(candidaturas, g.a).map(x => ({ ...x, c: concurso(id) }))), sus = suyas(ideas, g.a); if (!l.length && !sus.length && !propio) return null
  return (
    <Parte id="obra" titulo={propio ? 'Lo que has presentado' : 'Lo que ha presentado'} clase={css.obra}>
      {l.map(x => <Link key={x.id} href={rutaDe(x.c, x)}>
        {x.imagenes || esDinero(x.c) ? <Dinero x={x} aria-hidden="true" /> : null}
        <b>{x.texto}</b>
        <Apoyos dice={votos(x.votos)} de={x.c.titulo} />
      </Link>)}
      {sus.map(i => <Link key={i.id} href="/ideas"><span className="libro">{i.texto}</span><Apoyos dice={i.firmas ? firmas(i.firmas) : 'Sin firmas todavía'} de={i.articulo ? 'Enmienda' : 'Idea'} /></Link>)}
      {!ideas ? <p className={css.nada} role="status">{falla ? 'No se ha podido cargar.' : 'Buscando…'}</p> : !l.length && !sus.length && <div className={css.nada}>
        <p>Todavía nada. Una idea la firma quien quiera, y lo que gana un concurso entra en la Constitución.</p>
        <Link href="/ideas">Proponer una idea<Icono de="va" /></Link>
        <Link href="/concursos">Ver los concursos<Icono de="va" /></Link>
      </div>}
    </Parte>
  )
}
const Apoyos = ({ dice, de }) => <span className={css.apoyos}><span>{de}</span><strong>{dice}</strong></span>
