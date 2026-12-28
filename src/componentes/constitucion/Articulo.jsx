'use client'
import Link from 'next/link'
import { cierra, comoSeLlama, concurso, primera } from '../../lib/comun/concursos.js'
import { useVisto } from '../diseno/useVisto.js'
import { votos } from '../comun/participa.js'
import css from './articulo.module.css'

// x: uno de ARTICULOS
export function Articulo({ x: { n, de, dice, falta } }) {
  return (
    <article className={`${css.articulo} ${falta ? css.falta : ''}`}>
      <h2><span className="gotica">Artículo {n}</span><span className="libro">{de}</span></h2>
      <p className={falta ? 'lapiz' : 'libro'}>{falta ?? dice}</p>
    </article>
  )
}

// Un artículo que está en concurso: el hueco, y dentro, a lápiz, lo que va primero. Cuando se cierra, lo que ha ganado va a tinta. todo: lo que contesta /api/concursos. falla: si no ha contestado. titulo: h2 o h3, según dónde vaya
export function Hueco({ x: { concurso: id, n, de, dice, vota }, todo, falla, titulo: T = 'h2' }) {
  const c = concurso(id), va = todo?.concursos.find(x => x.id === id), gana = va && primera(c, va.candidaturas), ref = useVisto()
  const con = gana?.votos ? `, con ${votos(gana.votos)}` : '', texto = gana && comoSeLlama(c, gana.texto)
  return (
    <article className={css.concurso} id={id} ref={ref}>
      <T><span className="gotica">Artículo {n}</span><span className="libro">{de}</span></T>
      <p className={css.frase}><span className="libro">{dice}</span> <span className={css.raya}>{gana && <span className={`${va.abierto ? 'lapiz' : 'libro'} pluma ${texto.length > 14 ? css.largo : ''}`}>{texto}</span>}</span></p>
      <div className={css.margen}>
        <p>{!va ? falla ? 'No se ha podido cargar cómo va.' : ' ' : !va.abierto ? gana ? `Ha ganado${con}.` : 'El concurso se cerró sin votos.' : `${gana ? `Va ganando${con}. ` : va.candidaturas.length ? 'Todavía no hay votos. ' : 'Nadie se ha presentado. '}Se vota hasta el ${cierra(c)}.`}</p>
        <Link className="boton" href={`/concursos/${id}`}>{va?.abierto === false ? 'Ver cómo quedó' : vota}</Link>
      </div>
    </article>
  )
}
