import Link from 'next/link'
import { NOTAS } from './useLista.jsx'
import css from './portada.module.css'

// Lo que ve quien no ha entrado: qué es esto y la toma de posesión, que lo cuenta mientras se hace. Entrar con X es un enlace normal: la ida a X la hace el servidor
export function Alta({ lista }) {
  const aviso = lista.avisos.alta
  return (
    <div className={css.alta}>
      <h2>Aquí todo el mundo tiene un&nbsp;cargo</h2>
      <p className={css.que}>Un país ficticio que hacemos en X la gente de tech e IA de España. El tuyo sale de tus tuits, y antes de ejercerlo se jura.</p>
      {!lista.entrando && <div className={css.acciones}><Link id="entra" className="boton" href="/jura">Tomar posesión</Link><a className="boton hueco" href="/api/x">Entrar con X</a></div>}
      <p role="status" className={`${css.aviso} ${aviso?.mal ? 'mal' : ''}`}>{lista.entrando ? 'Entrando…' : aviso?.texto}</p>
      {!lista.entrando && <p className={css.nota}>{NOTAS.alta}</p>}
    </div>
  )
}
