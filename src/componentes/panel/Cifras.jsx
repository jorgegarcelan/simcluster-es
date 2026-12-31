import { cuentaIndicador, indicadores } from '../../lib/comun/panel.js'
import { Icono } from '../diseno/Icono.jsx'
import { Barrita, Linea, Va } from './piezas.jsx'
import css from './panel.module.css'

// Los indicadores. Cada uno lleva a lo que lo mueve, y se puede contar en X
export const Cifras = ({ c }) => (
  <ul className={css.cifras} aria-label="Los indicadores">{indicadores(c).map(x => (
    <li key={x.id}>
      <h3><Icono de={x.icono} />{x.nombre}</h3>
      <b>{x.vale}{x.unidad && <small> {x.unidad}</small>}</b>
      <p>{x.nota}</p>
      {x.curva ? <Linea v={x.curva} /> : x.parte !== undefined && <Barrita v={x.parte} />}
      <Va a={x.haz[1]} className={css.haz}>{x.haz[0]}<Icono de="va" /></Va>
      <Va a={cuentaIndicador(x)} className={css.cuenta} aria-label={`Contar en X: ${x.nombre}`}><Icono de="fuera" /></Va>
    </li>
  ))}</ul>
)
