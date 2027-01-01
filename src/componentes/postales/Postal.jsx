import { useEffect, useRef, useState } from 'react'
import { fuentes, VERSAL } from '../../lib/comun/dnia.js'
import { ALTO, ANCHO, anverso, reverso } from '../../lib/comun/postal.js'
import { enPalabras } from '../../lib/comun/postales.js'
import css from './postales.module.css'

const letras = () => Promise.all([fuentes(), document.fonts.load(`40px ${VERSAL}`)])
// Se dibuja al doble, y el navegador la encoge
function Cara({ pinta, d, cambia, ...mas }) {
  const ref = useRef(null), [listas, ponListas] = useState(false)
  useEffect(() => { let vale = true; letras().then(() => { if (vale) ponListas(true) }); return () => { vale = false } }, [])
  useEffect(() => { const x = ref.current.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, ANCHO, ALTO); pinta(x, d) }, [listas, ...cambia])
  return <canvas ref={ref} width={ANCHO * 2} height={ALTO * 2} {...mas} />
}

// Una postal, por los dos lados. d: { p, e, de, para, donde, m, t }, como la pide el dibujo de src/lib/comun/postal.js
export const Postal = ({ d, className = '' }) => (
  <div className={`${css.postal} ${className}`}><div>
    <Cara pinta={anverso} d={d} cambia={[d.p, d.e]} aria-hidden="true" />
    <Cara pinta={reverso} d={d} cambia={[d.p, d.e, d.de, d.para, `${d.donde}`, d.m, d.t]} role="img" aria-label={enPalabras({ ...d, para: d.para ?? 'quien_sea' })} />
  </div></div>
)
