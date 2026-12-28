import { useState } from 'react'
import { grabado } from '../../lib/comun/grabado.js'

const figuras = new Map()
export const figura = a => { // para quien no tiene foto
  if (!figuras.has(a)) figuras.set(a, grabado(a, { w: 96, h: 120, fondo: '#fff', paso: 4, escala: 1 }).toDataURL())
  return figuras.get(a)
}
export const foto = g => g.ver.replace(/\?.*/, '/foto')

// La foto de carné de alguien de la lista
export function Retrato({ de, ...mas }) {
  const [falla, ponFalla] = useState(false)
  return <img src={falla || !de.ver ? figura(de.a) : foto(de)} onError={() => ponFalla(true)} alt="" {...mas} />
}
