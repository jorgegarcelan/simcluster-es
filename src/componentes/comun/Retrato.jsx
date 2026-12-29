import { useState } from 'react'
import { grabado } from '../../lib/comun/grabado.js'
import { color } from '../diseno/color.js'

const figuras = new Map()
// Para quien no tiene foto. ancho: a cuánto se va a ver. Se dibuja a esa medida, porque si la encoge el navegador las líneas se emborronan
export const figura = (a, ancho = 48) => {
  const w = Math.round(ancho * Math.max(1, devicePixelRatio)), clave = `${w} ${a}`
  if (!figuras.has(clave)) figuras.set(clave, grabado(a, { w, h: w * 1.25, fondo: color('--blanco'), paso: w / 24, escala: 1 }).toDataURL())
  return figuras.get(clave)
}
export const foto = g => g.ver.replace(/\?.*/, '/foto')

// La foto de carné de alguien de la lista. Si la página viene hecha del servidor, la foto puede haber fallado antes de que nadie escuche: por eso se mira también al empezar
export function Retrato({ de, width, ...mas }) {
  const [falla, ponFalla] = useState(false)
  return <img src={falla || !de.ver ? figura(de.a, width) : foto(de)} onError={() => ponFalla(true)} ref={i => { if (i?.complete && !i.naturalWidth) ponFalla(true) }} alt="" width={width} {...mas} />
}
