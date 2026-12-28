import { NOTAS } from './useLista.jsx'
import css from './portada.module.css'

// Lo que ve quien no ha entrado. El botón es un enlace normal: la ida a X la hace el servidor
export function Alta({ lista }) {
  const aviso = lista.avisos.alta
  return (
    <div className={css.alta}>
      {!lista.otra && <h2>Tus tuits deciden tu&nbsp;cargo</h2>}
      <p className={css.que}>{lista.otra && 'Entras con X y tus tuits deciden tu cargo. '}En 2027, la gente te dará un ministerio.</p>
      {!lista.entrando && <a id="entra" className="boton" href="/api/x">Entrar con X</a>}
      <p role="status" className={`${css.aviso} ${aviso?.mal ? 'mal' : ''}`}>{lista.entrando ? 'Entrando…' : aviso?.texto}</p>
      {!lista.entrando && <p className={css.nota}>{NOTAS.alta}</p>}
    </div>
  )
}
