'use client'
import { useEffect, useRef, useState } from 'react'
import { quieto } from '../comun/sesion.js'
import { ondea } from './bandera.js'

// caja: dónde va la tela dentro del lienzo, según lo que mida. Sin WebGL2 o sin JavaScript sale la bandera de siempre
export function Bandera({ caja, className }) {
  const hueco = useRef(null), [falla, ponFalla] = useState(false)
  useEffect(() => { // el lienzo se crea aquí: uno que ya ha perdido su contexto no se puede volver a usar
    const cv = document.createElement('canvas'); hueco.current.replaceChildren(cv)
    const para = ondea(cv, { caja, noche: ['dia', 'noche'].includes(document.documentElement.dataset.aire), quieta: quieto() }); if (!para) { cv.remove(); ponFalla(true) }
    return () => para?.()
  }, [])
  return <div className={className} ref={hueco} role="img" aria-label="La bandera de la República, roja con un menos arriba y verde con un más abajo"><noscript><img src="/bandera.svg" alt="" /></noscript>{falla && <img src="/bandera.svg" alt="" />}</div>
}
