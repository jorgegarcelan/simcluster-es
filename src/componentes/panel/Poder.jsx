import { cierra, esDinero } from '../../lib/comun/concursos.js'
import { EMBAJADAS } from '../../lib/comun/embajadas.js'
import { AVISOS, buscaGente, cerca, num } from '../../lib/comun/panel.js'
import { largo, nombre } from '../mapa/provinciasDelMapa.js'
import { Icono } from '../diseno/Icono.jsx'
import { Parte, Tarjeta, Va } from './piezas.jsx'
import css from './panel.module.css'

// Los puestos que están libres de verdad: [icono, título, qué hace falta, verbo, ruta]
const plazas = (g, { vacias, estrenadas, embajadas, ideas, avisos, concurso: v }) => {
  const vacia = vacias.length > 0 && cerca(g?.p, vacias, g?.a), libres = Object.keys(EMBAJADAS).length - embajadas.length, sinFirma = ideas?.filter(i => !i.firmas && !i.mia).length
  return [
    vacia && ['sitio', `${estrenadas.has(vacia) ? 'Habitante' : 'Primera persona'} de ${nombre(vacia)}`, `Requisito: vivir en ${largo(vacia)}. También vale conocer a alguien.`, 'Buscarla', buscaGente(vacia, estrenadas.has(vacia))],
    ['bandera', 'Al frente de una embajada', `Quedan ${num(libres)} países libres. El puesto es de quien llega primero.`, 'Ver cuáles', '/embajadas'],
    v && [esDinero(v) ? 'moneda' : 'voto', esDinero(v) ? 'Casa de la moneda' : v.titulo, v.candidaturas.length ? `Hay ${v.candidaturas.length === 1 ? 'una propuesta' : `${num(v.candidaturas.length)} propuestas`}. ${esDinero(v) ? 'No hace falta saber de economía, y se nota.' : `La plaza se cubre el ${cierra(v)}.`}` : 'No se ha presentado nadie. Hoy ganaría cualquiera.', 'Presentarse', `/concursos/${v.id}`],
    ideas && ['ideas', ideas.length ? `Autoría de la idea número ${num(ideas.length + 1)}` : 'Autoría de la primera idea', sinFirma ? `Las hay que esperan su primera firma: ${num(sinFirma)}. La tuya puede correr otra suerte.` : ideas.length ? 'Las anteriores ya tienen firmas. Hay nivel.' : 'No hay nada propuesto, así que no hay con qué compararla.', 'Proponerla', '/ideas'],
    avisos > 0 && ['codigo', 'Obra pública', `${avisos === 1 ? 'Hay un aviso abierto' : `Hay ${num(avisos)} avisos abiertos`} en GitHub. Se cobra en agradecimiento.`, 'Verlos', AVISOS],
  ].filter(Boolean)
}

// Los puestos libres y quién manda. Lo que no está decidido, como el Gobierno, sale vacante y a lápiz
export function Poder({ g, c }) {
  const va = c.moneda, abiertas = c.embajadas.length
  const mandan = [['gobierno', 'Presidencia'], ['gente', 'Congreso'], ['paro', 'Ministerios'], ['bandera', 'Embajadas', abiertas > 0 && (abiertas === 1 ? 'Una abierta' : `${num(abiertas)} abiertas`)], ['firma', 'Constitución', c.conX > 0 && (c.conX === 1 ? 'Una firma' : `${num(c.conX)} firmas`)], ['moneda', 'Moneda', va && `«${va.texto}», en funciones`]]
  return (
    <Parte id="manda" titulo="Quién manda aquí" dice="Nadie. Se arregla con las elecciones, que están por decidir." clase={css.dos}>
      <Tarjeta titular="h3" id="plazas" icono="paro" titulo="Empleo público" className={css.plazas}>
        <p>Plazas libres de verdad. No hay temario.</p>
        <ul>{plazas(g, c).map(([icono, titulo, dice, verbo, a]) => <li key={titulo}><Icono de={icono} /><div><h4>{titulo}</h4><p>{dice}</p></div><Va a={a} className="boton hueco">{verbo}</Va></li>)}</ul>
      </Tarjeta>
      <Tarjeta titular="h3" id="mandan" icono="gobierno" titulo="Instituciones" className={css.mandan}>
        <dl>{mandan.map(([icono, que, quien]) => <div key={que}><dt><Icono de={icono} />{que}</dt><dd className={quien ? '' : 'lapiz'}>{quien || 'Vacante'}</dd></div>)}</dl>
        <div className={css.pie}><Va a="/ideas?etapa=elecciones" className="boton hueco">Decir cómo se elige</Va></div>
      </Tarjeta>
    </Parte>
  )
}
