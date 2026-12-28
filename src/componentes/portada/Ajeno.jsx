import { enFrase } from './Dentro.jsx'
import css from './portada.module.css'

// El DNIA de otra persona, desde el enlace de su tuit
export function Ajeno({ de, conocida }) {
  return (
    <div className={css.ajeno}>
      <h2>@{de.a} va de número {de.n} en la lista</h2>
      {de.k && <p className={css.cabeza}>{enFrase(de.k)}</p>}
      <p>Las votaciones para darle un ministerio abren en 2027.</p>
      {conocida && <a className="boton" href="/">Ver mi DNIA</a>}
    </div>
  )
}
