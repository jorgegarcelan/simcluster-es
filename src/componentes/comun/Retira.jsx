import { useState } from 'react'

// Retirar algo, que pregunta antes. que: lo que se hace, si no es retirar. children: lo que dice al preguntar
// Pregunta y confirma el mismo botón, para que no se pierda el foco. Por eso no cuenta el segundo clic de un doble clic, ni la tecla que se deja pulsada
export function Retira({ que = 'Retirar', retira, children }) {
  const [desde, ponDesde] = useState(0) // cuándo se ha preguntado
  return <>
    <button className="enlace" type="button" onClick={e => desde && e.timeStamp - desde > 600 ? retira() : ponDesde(e.timeStamp)}>{desde ? children : que}</button>
    {desde > 0 && <button className="enlace" type="button" onClick={e => { e.currentTarget.previousSibling.focus(); ponDesde(0) }}>No</button>}
  </>
}
