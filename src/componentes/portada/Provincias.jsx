import { PROVINCIAS } from '../../lib/comun/provincias.js'

const FUERA = '00', EN_ORDEN = Object.entries(PROVINCIAS).sort(([a, [x]], [b, [y]]) => (a === FUERA) - (b === FUERA) || x.localeCompare(y, 'es'))

// El desplegable de provincias, con «Fuera de España» al final. nada: lo que pone mientras no se elige ninguna
export const Provincias = ({ nada = 'Elige una', ...props }) => (
  <select name="provincia" autoComplete="address-level1" required {...props}>
    <option value="">{nada}</option>
    {EN_ORDEN.map(([id, [nombre]]) => <option key={id} value={id}>{nombre}</option>)}
  </select>
)
