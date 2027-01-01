import { tuyas } from '../../lib/comun/buzon.js'
import { Icono } from '../diseno/Icono.jsx'
import { Barrita, Parte, Va } from '../panel/piezas.jsx'
import panel from '../panel/panel.module.css'
import css from './perfil.module.css'

// Tus cifras, como los indicadores del país. c: lo que da cuentas()
export const Cifras = ({ g, c, concursos }) => (
  <Parte id="cifras" titulo="Tus cifras">
    <ul className={`${panel.cifras} ${css.cifras}`}>{tuyas(g, c, concursos).map(x => (
      <li key={x.id}>
        <h3><Icono de={x.icono} />{x.nombre}</h3>
        <b>{x.vale}{x.unidad && <small> {x.unidad}</small>}</b>
        {x.parte !== undefined && <Barrita v={x.parte} />}
        <p>{x.nota}</p>
        <Va a={x.haz[1]} className={panel.haz}>{x.haz[0]}<Icono de="va" /></Va>
      </li>
    ))}</ul>
  </Parte>
)
