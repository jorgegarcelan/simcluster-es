import { useEffect, useRef } from 'react'
import css from './panel.module.css'

// Lo que se pregunta antes de hacer algo que se lleva cosas por delante. El segundo clic de un doble clic no cuenta
export function Pregunta({ si, haz, no, children }) {
  const texto = useRef(null), desde = useRef(0)
  useEffect(() => { desde.current = performance.now(); texto.current.focus({ preventScroll: true }) }, [])
  return <div className={css.seguro}><p ref={texto} tabIndex={-1}>{children}</p><button className="boton hueco" type="button" onClick={() => performance.now() - desde.current > 600 && haz()}>{si}</button><button className="boton hueco" type="button" onClick={no}>No</button></div>
}
