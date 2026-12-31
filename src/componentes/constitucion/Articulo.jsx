'use client'
import Link from 'next/link'
import { NUEVO } from '../../lib/comun/constitucion.js'
import { concurso, plazo, primera, queEspera, sePresenta } from '../../lib/comun/concursos.js'
import { useVisto } from '../diseno/useVisto.js'
import { firmas, votos } from '../comun/participa.js'
import css from './articulo.module.css'

export const estaPorEscribir = x => Array.isArray(x.dice) && x.dice.every(d => d.falta)
const Cabecera = ({ x: { n, de }, titulo: T = 'h2' }) => <T><span className="gotica">Artículo {n}</span><span className="libro">{de}</span></T>

// x: un artículo con su texto. suyas: las enmiendas que tiene, de más a menos firmadas
export function Articulo({ x, suyas }) {
  const l = x.dice.map((d, i) => <li key={i} className={d.falta ? 'lapiz' : 'libro'}>{d.falta ?? d}</li>)
  return (
    <article className={css.articulo}>
      <Cabecera x={x} />
      {l.length > 1 ? <ol className={css.apartados}>{l}</ol> : <ul className={css.apartados}>{l}</ul>}
      {!x.fijo && <Enmiendas id={x.id} suyas={suyas} />}
    </article>
  )
}

// Lo que alguien propone para ese artículo, en un papel grapado al pie. Al artículo que falta se le propone entero
export function Enmiendas({ id, suyas = [] }) {
  const [x] = suyas
  return (
    <div className={css.pie}>
      {x && <p className={css.enmienda}><span className="libro">{x.texto}</span><span><b>@{x.a}</b> <Link href={`/ideas?articulo=${id}`}>{suyas.length === 1 ? x.firmas ? firmas(x.firmas) : 'Firmarla' : `Ver las ${suyas.length} enmiendas`}</Link></span></p>}
      <Link className={css.enmendar} href={`/ideas?articulo=${id}#idea`}>{id === NUEVO ? 'Proponer un artículo' : 'Proponer una enmienda'}</Link>
    </div>
  )
}

// Un artículo que está en concurso: el hueco, y dentro, a lápiz, lo que va primero. Cuando se cierra, lo que ha ganado va a tinta. todo: lo que contesta /api/concursos. falla: si no ha contestado. titulo: h2 o h3, según dónde vaya
export function Hueco({ x, todo, falla, titulo }) {
  const { concurso: id, dice, vota } = x, c = concurso(id, todo?.concursos), va = todo?.concursos.find(x => x.id === id), gana = va && primera(c, va.candidaturas), ref = useVisto()
  const con = gana?.votos ? `, con ${votos(gana.votos)}` : '', texto = gana?.texto
  return (
    <article className={css.concurso} id={id} ref={ref}>
      <Cabecera x={x} titulo={titulo} />
      <p className={css.frase}><span className="libro">{dice}</span> <span className={css.raya}>{gana && <span className={`${va.abierto ? 'lapiz' : 'libro'} pluma ${texto.length > 14 ? css.largo : ''}`}>{texto}</span>}</span></p>
      <div className={css.margen}>
        <p>{!va ? falla ? 'No se ha podido cargar cómo va.' : ' ' : !va.abierto ? gana ? `Ha ganado${con}.` : 'El concurso se cerró sin votos.' : `${gana ? `Va ganando${con}. ` : va.candidaturas.length ? 'Todavía no hay votos. ' : sePresenta(c) ? 'Nadie se ha presentado. ' : ''}${c.espera ? queEspera(c) : `Se vota ${plazo(c)}.`}`}</p>
        <Link className="boton" href={`/concursos/${id}${va?.abierto === false || c.espera ? '' : '#papeleta'}`}>{va?.abierto === false ? 'Ver cómo quedó' : c.espera ? 'Ver el concurso' : vota}</Link>
      </div>
    </article>
  )
}
