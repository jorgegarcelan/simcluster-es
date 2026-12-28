import Link from 'next/link'
import { CONCURSOS } from './muestra.js'
import css from './articulo.module.css'

// Un artículo por línea: el número, de qué trata y lo que dice. Los que tienen concurso llevan un hueco, y dentro, a lápiz, quien va primero
export const ARTICULOS = [
  { n: 'I', de: 'De la gente', dice: 'Es de la República quien entra con X y dice en qué provincia vive. Puede irse cuando quiera, y se borra todo lo suyo.' },
  { n: 'II', de: 'De los cargos', dice: 'Cada persona tiene un cargo sacado de sus propios tuits. No hay dos iguales y ninguno está pagado.' },
  { n: 'III', de: 'Del DNIA', dice: 'El DNIA acredita a su titular ante nadie. Vale hasta que se caiga producción.' },
  { n: 'IV', de: 'Del territorio', dice: <>La República tiene 52 provincias. Son las de siempre, con otro nombre, y están en <Link href="/mapa">el mapa</Link>.</> },
  { n: 'V', de: 'De la bandera', dice: 'La bandera tiene dos franjas. La de arriba es roja y quita; la de abajo es verde y añade.' },
  { n: 'VI', de: 'De la moneda', id: 'moneda', dice: ['La moneda de la República es ', '.'] },
  { n: 'VII', de: 'Del lema', id: 'lema', dice: ['El lema de la República es ', '.'] },
  { n: 'VIII', de: 'De los billetes', falta: 'Sale a concurso cuando la moneda tenga nombre.' },
  { n: 'IX', de: 'De los medios', falta: 'La televisión pública, el diario en papel y el periódico digital también saldrán a concurso.' },
  { n: 'X', de: 'Del Gobierno', falta: <>Primero se eligen diputados. Después, presidencia y ministerios. Cómo se hace <Link href="/hoja-de-ruta">está por decidir</Link>.</> },
  { n: 'XI', de: 'De la reforma', dice: <>Quien quiera cambiar algo lo propone en <Link href="/v4/ideas">Ideas</Link>, y quien esté de acuerdo lo firma.</> },
]

export function Articulo({ cual, titulo: T = 'h3' }) {
  const { n, de, id, dice, falta } = ARTICULOS.find(x => x.n === cual || x.id === cual), c = CONCURSOS[id]
  return (
    <article className={`${css.articulo} ${falta ? css.vacio : ''}`} id={id}>
      <T className={css.cabeza}><span className="gotica">Artículo {n}</span> <span className="caslon">{de}</span></T>
      <p className={`caslon ${css.dice}`}>{c ? <>{dice[0]}<span className={css.lapiz}>{c.va[0]}</span>{dice[1]}</> : falta ?? dice}</p>
      {c && <div className={css.margen}><p>Va primero «{c.va[0]}», con {c.va[1]} votos. Se vota hasta el {c.hasta}.</p><a className="boton" href={`/v4/constitucion#${id}`}>{c.pide}</a></div>}
    </article>
  )
}
