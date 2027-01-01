import Link from 'next/link'
import { ARTICULOS } from '../../lib/comun/constitucion.js'
import { CARTAS, Miniatura } from '../comun/Miniaturas.jsx'
import css from './actos.module.css'

// Lo que se puede hacer con un cargo, con lo que hay ahora mismo. De cada página, [qué se hace, cómo está hoy, adónde va]. d: lo de useDatos
export const ACTOS = {
  '/ideas': ({ ideas }) => { const l = ideas?.ideas, mas = l && Math.max(0, ...l.map(i => i.firmas)); return ['Firmar una idea', !l ? 'Lo que le falta al país, escrito por su gente.' : !l.length ? 'Todavía no hay ninguna: propón la primera.' : `Hay ${l.length}. La primera lleva ${mas === 1 ? '1 firma' : `${mas} firmas`}.`, '/ideas'] },
  '/concursos': d => { const [titulo, dice, verbo, ruta] = CARTAS.Participa(d); return [verbo === 'Votar' ? 'Votar' : 'Preparar un diseño', `${titulo}. ${dice}`, ruta] },
  '/constitucion': () => ['Enmendar la Constitución', `Son ${ARTICULOS.length} artículos y se puede discutir cualquiera.`, '/constitucion'],
  '/citaciones': () => ['Citar a quien falta', 'Una carta oficial con su arroba, para mandarla por X.', '/citaciones'],
}
// hechos: las páginas donde ya has hecho algo
export function Actos({ d, hechos = [], className = '' }) {
  return <ul className={`${css.actos} ${className}`}>{Object.entries(ACTOS).map(([pagina, f]) => { const [que, como, ruta] = f(d); return (
    <li key={pagina}><Link href={ruta}><span className={css.cuadro} aria-hidden="true"><Miniatura de={pagina} d={d} /></span><b>{que}</b><span>{como}</span>{hechos.includes(pagina) && <span className={css.hecho}>Ya lo has hecho alguna vez</span>}</Link></li>
  ) })}</ul>
}
