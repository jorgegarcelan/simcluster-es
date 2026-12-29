import { useState } from 'react'
import { EMBAJADAS, FUERA } from '../../lib/comun/embajadas.js'
import { PROVINCIAS } from '../../lib/comun/provincias.js'

const porNombre = (l, ultima) => Object.entries(l).sort(([a, [x]], [b, [y]]) => (a === ultima) - (b === ultima) || x.localeCompare(y, 'es')), EN_ORDEN = porNombre(PROVINCIAS, FUERA), PAISES = porNombre(EMBAJADAS)
const opciones = l => l.map(([id, [nombre]]) => <option key={id} value={id}>{nombre}</option>)

// El desplegable de provincias, con «Fuera de España» al final. nada: lo que pone mientras no se elige ninguna
export const Provincias = ({ nada = 'Elige una', ...props }) => (
  <select name="provincia" autoComplete="address-level1" required {...props}>
    <option value="">{nada}</option>
    {opciones(EN_ORDEN)}
  </select>
)

// Dónde vive alguien, con sus etiquetas: la provincia y, si es fuera de España, el país, que se puede dejar sin decir. provincia y pais: lo que pone en cada etiqueta. p y e: lo que hay ahora. elige: recibe lo que se va eligiendo
export function Domicilio({ id, provincia, pais, p, e, elige, ...props }) {
  const [donde, ponDonde] = useState(p ?? '')
  const cambia = ({ currentTarget: s }) => { if (s.name === 'provincia') ponDonde(s.value); elige?.({ provincia: s.form.provincia.value, pais: s.form.provincia.value === FUERA && s.form.pais?.value || '' }) }
  return <>
    <label htmlFor={id}>{provincia}</label>
    <Provincias id={id} defaultValue={p ?? ''} {...props} onChange={cambia} />
    {donde === FUERA && <>
      <label htmlFor={`${id}-pais`}>{pais}</label>
      <select id={`${id}-pais`} name="pais" autoComplete={props.autoComplete ?? 'country'} defaultValue={e ?? ''} aria-describedby={props['aria-describedby']} onChange={cambia}>
        <option value="">Sin decir</option>
        {opciones(PAISES)}
      </select>
    </>}
  </>
}
