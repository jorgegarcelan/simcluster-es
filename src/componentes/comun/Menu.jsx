import Link from 'next/link'
import { CARTAS, CUENTAS, Miniatura, useDatos } from './Miniaturas.jsx'
import css from './menu.module.css'

const alumbra = e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`) }

// Lo que sale al abrir una sección de la barra: una carta con lo que pasa ahora y sus páginas, cada una con su miniatura
export default function Menu({ nombre, imagen, paginas, actual, cierra, avisos }) {
  const d = useDatos(), [titulo, dice, boton, va] = CARTAS[nombre](d)
  return <>
    <Link className={css.carta} href={va} onClick={cierra} onPointerMove={alumbra}>
      <img src={imagen} width="2160" height="600" alt="" />
      <span className={css.dentro}><strong>{titulo}</strong>{dice && <span>{dice}</span>}<span className={css.boton}>{boton}</span></span>
    </Link>
    <ul className={css.paginas} data-son={paginas.length}>{paginas.map(([r, n]) => (
      <li key={r}><Link href={r} aria-current={actual(r)} onClick={cierra}>
        <span className={css.cuadro} aria-hidden="true"><Miniatura de={r} d={d} /></span>
        <span className={css.pie}><b>{n}</b>{avisos(r)}{CUENTAS[r]?.(d) && <span>{CUENTAS[r](d)}</span>}</span>
      </Link></li>
    ))}</ul>
  </>
}
