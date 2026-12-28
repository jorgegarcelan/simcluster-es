import { NOTAS } from './useLista.jsx'
import css from './portada.module.css'

// Lo que ve quien no ha entrado. El botón es un enlace normal: la ida a X la hace el servidor
export function Alta({ lista }) {
  const aviso = lista.avisos.alta
  return (
    <div className={css.alta}>
      {!lista.entrando && <a id="entra" className="boton" href="/api/x">Entrar con X</a>}
      <p role="status" className={aviso?.mal ? 'mal' : ''}>{lista.entrando ? 'Entrando…' : aviso?.texto}</p>
      {!lista.entrando && <p>{NOTAS.alta}</p>}
    </div>
  )
}
