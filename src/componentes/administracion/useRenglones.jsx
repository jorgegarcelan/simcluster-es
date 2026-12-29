import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { fallo, manda } from '../comun/participa.js'
import css from './panel.module.css'

// Un renglón por dato, con sus botones al final. Lo que se abre al pulsar uno y lo que ha pasado salen en su renglón. ruta: a dónde se manda lo que se cambia. pide: vuelve a cargar los datos
export function useRenglones(ruta, pide) {
  const [abierto, ponAbierto] = useState(''), [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState({}), aviso = useRef(null), mio = useId()
  useEffect(() => { if (dice.texto) aviso.current?.focus({ preventScroll: true }) }, [dice])
  // Al cerrar lo que se ha abierto, el foco vuelve a su botón
  const cierra = () => { flushSync(() => ponAbierto('')); document.getElementById(mio + abierto)?.focus() }
  // en: el renglón. hecho: lo que se dice si va bien. mientras: lo que se dice si tarda. seFue: a dónde va lo que se dice si al hacerlo desaparece el renglón
  const haz = async (en, metodo, datos, hecho, { mientras, seFue } = {}) => {
    if (ocupado) return; ponOcupado(true); ponDice(mientras ? { en, texto: mientras } : {}); const [ok, r] = await manda(ruta, metodo, datos); ponOcupado(false)
    if (!ok) return ponDice({ en, texto: fallo(r) }); if (seFue) return seFue(hecho); ponAbierto(''); await pide(); ponDice({ en, texto: hecho })
  }
  const boton = (id, texto) => <button id={mio + id} className="boton hueco" type="button" onClick={() => { ponDice({}); ponAbierto(id) }}>{texto}</button>
  const fila = (id, titulo, texto, botones, dentro) => (
    <div className={css.dato}>
      <h3>{titulo}</h3><p>{texto}</p>{!dentro && botones && <div>{botones}</div>}{dentro}
      {dice.en === id && <p ref={aviso} tabIndex={-1} role="status" className={css.dice}>{dice.texto}</p>}
    </div>
  )
  return { abierto, ocupado, cierra, haz, boton, fila }
}
// Para un formulario: f recibe lo que se ha rellenado
export const alMandar = f => e => { e.preventDefault(); f(Object.fromEntries(new FormData(e.currentTarget))) }
