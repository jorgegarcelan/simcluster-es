import Link from 'next/link'
import { Icono } from '../diseno/Icono.jsx'
import css from './panel.module.css'

// Una parte del panel: su título y un solo tablero, donde cada cosa es una casilla. clase: cómo se reparte
export const Parte = ({ id, titulo, dice, clase = '', children }) => (
  <section aria-labelledby={id}>
    <div className={css.rotulo}><h2 id={id}>{titulo}</h2>{dice && <p>{dice}</p>}</div>
    <div className={`${css.tablero} ${clase}`}>{children}</div>
  </section>
)
// Una tarjeta: el icono, el título y lo que lleve. id: para llegar a ella desde un indicador o desde lo que te toca. dice: lo que va al lado del título. Dentro de una parte es una casilla, y su título va por debajo del de la parte: titular="h3"
export const Tarjeta = ({ id, icono, titulo, dice, titular: T = 'h2', className = '', children }) => (
  <section className={`${css.tarjeta} ${className}`} id={id} aria-labelledby={`t-${id}`}>
    <T id={`t-${id}`} className={css.titulo}><Icono de={icono} /><span>{titulo}</span>{dice && <small>{dice}</small>}</T>
    {children}
  </section>
)
// Un enlace a donde sea. Los de X y GitHub se abren aparte, para no perder el panel. /api/x va con <a>, porque no es una página
export function Va({ a, ...mas }) {
  if (a.startsWith('http')) return <a href={a} target="_blank" rel="noopener" {...mas} />
  return a[0] === '#' || a.startsWith('/api/') ? <a href={a} {...mas} /> : <Link href={a} prefetch={false} {...mas} />
}

// Una parte de un total, de 0 a 1
export const Barrita = ({ v, className = '' }) => <i className={`${css.parte} ${className}`} style={{ '--v': v }} aria-hidden="true" />
// Cómo ha ido una cifra día a día. El último punto va marcado. La línea se estira con la tarjeta, y el trazo no
export function Linea({ v }) {
  const l = v.length > 1 ? v : [...v, ...v], menos = Math.min(...l), mas = Math.max(...l), p = l.map((n, i) => `${(3 + i * 90 / (l.length - 1)).toFixed(1)} ${(27 - (mas === menos ? .5 : (n - menos) / (mas - menos)) * 23).toFixed(1)}`)
  return (
    <svg className={css.linea} viewBox="0 0 96 30" preserveAspectRatio="none" aria-hidden="true">
      <path className={css.bajo} d={`M${p.join('L')}V30H3Z`} /><path d={`M${p.join('L')}`} /><path className={css.punto} d={`M${p.at(-1)}h.01`} />
    </svg>
  )
}
// Una casilla por persona o por provincia: llenas, las que ya están. tuya: cuál es la tuya. Con muchas no se distinguen, y va una barra
const CABEN = 156
export const Casillas = ({ llenas, total, tuya = -1 }) => total > CABEN ? <Barrita v={llenas / total} className={css.gorda} />
  : <div className={`${css.casillas} ${total > 60 ? css.finas : ''}`} aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={`${i < llenas ? '' : css.hueca} ${i === tuya ? css.tuya : ''}`} />)}</div>
