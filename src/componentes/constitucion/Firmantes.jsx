import Link from 'next/link'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { Firma } from '../diseno/Firma.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import css from './constitucion.module.css'

export function HojaDeFirmas({ l = [] }) {
  let i = 0
  return <div className={css.firmas}>{l.map((columna, k) => <dl key={k}>{columna.map(([p, gente]) => <div key={p}><dt className="libro">{PROVINCIAS[p]?.[1] ?? 'Sin provincia'}</dt>{gente.map(x => <dd key={x.a} className="pluma" style={{ '--tarda': '.6s', '--espera': `${(i++ * .05).toFixed(2)}s` }}><Firma a={x.a} /></dd>)}</div>)}</dl>)}</div>
}

// Firma quien ha entrado con X y sale en el mapa, así que tu firma aparece al entrar y se va contigo
export function Fe({ g, cuantas, falla }) {
  const firmo = !!g?.j && g.m !== false
  return (
    <div className={css.fe}>
      <p className="libro">Dada en localhost, por consentimiento unánime de quienes estaban conectados. Entra en vigor cuando pase las pruebas. En fe de lo cual la firmamos.</p>
      <Lacre className={`${css.lacre} ${firmo ? css.cae : ''}`} />
      <p className={css.raya}>{firmo && <span key={g.a} className={`pluma ${css.escribe}`}><Firma a={g.a} tuya /></span>}</p>
      {g !== undefined && !firmo && (g?.j ? <p>Para firmarla tienes que <Link href="/perfil">salir en el mapa</Link>.</p> : <a className="boton" href="/api/x">Entrar con X para firmar</a>)}
      {firmo && <p>La firmaste al entrar con X.</p>}
      <p role="status">{falla ? 'No se han podido cargar las firmas. Recarga la página.' : cuantas === undefined ? '' : cuantas === 1 ? 'La ha firmado una persona.' : cuantas ? `La han firmado ${cuantas} personas.` : 'Todavía no la ha firmado nadie.'}</p>
      <p>La han hecho posible los <Link href="/fundadores">fundadores de la República</Link>.</p>
    </div>
  )
}
