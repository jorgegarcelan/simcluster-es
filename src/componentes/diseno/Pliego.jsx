import { Firma } from './Firma.jsx'
import { Pluma } from './Pluma.jsx'
import css from './pliego.module.css'

// Un pliego de firmas con la pluma encima, para enseñar una idea en una vitrina. i: la idea. Es un dibujo: lo que dice va escrito al lado. Se mide en em, como el sobre
const RENGLONES = [0, 1, 2, 3, 4, 5]
export function Pliego({ i, className = '' }) {
  const l = (i?.ultimas ?? []).slice(0, 4), ultima = Math.max(0, l.length - 1)
  return (
    <div className={`${css.pliego} ${className}`} aria-hidden="true">
      <p><span>Pliego de firmas</span>{i && <span>{i.firmas} {i.firmas === 1 ? 'firma' : 'firmas'}</span>}</p><p className="libro">{i?.texto ?? 'Lo que le falta al país.'}</p>
      <ol>{RENGLONES.map(n => <li key={n}><span>{n + 1}</span><span>{l[n] && <Firma a={l[n]} />}</span></li>)}</ol>
      <svg style={{ '--fila': ultima >> 1, '--col': ultima % 2 }} viewBox="0 0 100 100"><g transform="scale(.42)"><Pluma gira={-34} /></g></svg>
    </div>
  )
}
