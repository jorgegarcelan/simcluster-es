import { mide } from '../diseno/mide.js'
import { enFrase } from './Dentro.jsx'
import css from './portada.module.css'

// El DNIA de otra persona, desde el enlace de su tuit
export function Ajeno({ de, conocida }) {
  return (
    <div className={css.dentro}>
      <h2 style={{ '--mide': mide(`@${de.a}`) }}><span>@{de.a}</span> va de número <b>{de.n}</b> <span>en la lista</span></h2>
      {de.k && <p className={css.cabeza}>{enFrase(de.k)}</p>}
      <p className={css.vota}>Las votaciones para darle un ministerio abren en 2027.</p>
      {conocida && <a className={`boton ${css.mio}`} href="/">Ver mi DNIA</a>}
    </div>
  )
}
