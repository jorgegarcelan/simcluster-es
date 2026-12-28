'use client'
import Link from 'next/link'
import { cierra, concurso } from '../../lib/comun/concursos.js'
import { votos } from '../../componentes/espera/participa.js'
import { ARTICULOS } from './articulos.jsx'
import { useVisto } from './useVisto.js'
import css from './articulo.module.css'

export function Articulo({ n, titulo: T = 'h2' }) {
  const { de, dice, falta } = ARTICULOS.find(x => x.n === n)
  return (
    <article className={`${css.articulo} ${falta ? css.falta : ''}`}>
      <T><span className="gotica">Artículo {n}</span><span className="caslon">{de}</span></T>
      <p className="caslon">{falta ?? dice}</p>
    </article>
  )
}

// Un artículo que está en concurso: el hueco, y dentro, a lápiz, lo que va primero
export function Hueco({ id, todo, titulo: T = 'h2' }) {
  const { n, de, dice } = ARTICULOS.find(x => x.concurso === id), c = concurso(id), va = todo?.concursos.find(x => x.id === id), primera = va?.candidaturas[0], ref = useVisto()
  return (
    <article className={css.concurso} id={id} ref={ref}>
      <T><span className="gotica">Artículo {n}</span><span className="caslon">{de}</span></T>
      <p className={css.frase}><span className="caslon">{dice}</span> <span className={css.raya}>{primera && <span className={`lapiz pluma ${primera.texto.length > 14 ? css.largo : ''}`}>{primera.texto}</span>}</span></p>
      <div className={css.margen}>
        <p>{!va ? ' ' : !va.abierto ? 'El concurso está cerrado.' : `${primera ? `Va primero, con ${votos(primera.votos)}. ` : 'Nadie se ha presentado. '}Se vota hasta el ${cierra(c)}.`}</p>
        <Link className="boton" href={`/concursos/${id}`}>{va?.abierto === false ? 'Ver el resultado' : `Votar ${id === 'moneda' ? 'la moneda' : 'el lema'}`}</Link>
      </div>
    </article>
  )
}
