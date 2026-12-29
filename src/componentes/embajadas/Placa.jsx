import { embajada, enLargo } from '../../lib/comun/embajadas.js'
import { Escudo } from '../diseno/Escudo.jsx'
import { mide } from '../diseno/mide.js'
import css from './placa.module.css'

// La placa que va en la puerta. En su página es el título, y en la lista, una más. e: el país. n y t: su número y cuándo se abrió; sin ellos aún no está abierta, y va a lápiz. as: qué título es
export function Placa({ e, n, t, as: T = 'h2' }) {
  const nombre = embajada(e)
  return (
    <div className={`${css.placa} ${n ? '' : css.falta} ${nombre.length > 16 ? css.larga : ''}`}>
      <Escudo hueco="var(--fondo)" />
      <T><span>Embajada de la República en</span> <b style={{ '--mide': Math.max(...nombre.split(' ').map(mide)) }}>{nombre}</b></T>
      <p>{n ? <>N.º {n}, abierta el <time dateTime={t}>{enLargo(t)}</time></> : 'Sin abrir'}</p>
    </div>
  )
}
