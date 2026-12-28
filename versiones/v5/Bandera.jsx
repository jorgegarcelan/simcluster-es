'use client'
import { useEffect, useRef, useState } from 'react'
import { quieto } from '../../componentes/espera/sesion.js'
import { ondea } from './bandera.js'

export function Bandera({ caja, papel, className }) {
  const hueco = useRef(null), [falla, ponFalla] = useState(false)
  useEffect(() => { // el lienzo se crea aquí: uno que ya ha perdido su contexto no se puede volver a usar
    const cv = document.createElement('canvas'); hueco.current.replaceChildren(cv)
    const para = ondea(cv, { caja, papel, quieta: quieto() }); if (!para) { cv.remove(); ponFalla(true) }
    return () => para?.()
  }, [])
  return <div className={className} ref={hueco} role="img" aria-label="La bandera de la República, roja con un menos arriba y verde con un más abajo">{falla && <img src="/bandera.svg" alt="" />}</div>
}
