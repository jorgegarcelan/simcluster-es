import { PROVINCIAS } from '../../lib/comun/provincias.js'

const FUERA = '00', EN_ORDEN = Object.entries(PROVINCIAS).sort(([a, [x]], [b, [y]]) => (a === FUERA) - (b === FUERA) || x.localeCompare(y, 'es'))

// El desplegable de provincias, con «Fuera de España» al final
export const Provincias = props => (
  <select name="provincia" autoComplete="address-level1" required {...props}>
    <option value="">Elige una</option>
    {EN_ORDEN.map(([id, [nombre]]) => <option key={id} value={id}>{nombre}</option>)}
  </select>
)
