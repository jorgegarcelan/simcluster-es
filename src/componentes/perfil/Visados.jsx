import Link from 'next/link'
import { useId } from 'react'
import { embajada, FUERA, ruta, sitio } from '../../lib/comun/embajadas.js'
import { semilla } from '../../lib/comun/grabado.js'
import { firmas, votos } from '../comun/participa.js'
import { Escudo } from '../diseno/Escudo.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { mide } from '../diseno/mide.js'
import css from './visados.module.css'

const fecha = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Madrid' })
const FALTAN = { pais: ['Tu embajada', 'Falta tu país'], constitucion: ['La Constitución', 'Falta tu firma'], voto: [null, 'Falta tu voto'], candidatura: [null, 'No te has presentado'], ideas: ['Ideas', 'No has propuesto ninguna'], firmas: ['Ideas', 'No has firmado ninguna'] }
const Grande = ({ children: t }) => <b style={{ '--mide': mide(t) }}>{t}</b>
// El nombre de un país puede ser muy largo. Va en las líneas que haga falta, y la palabra más ancha dice a qué tamaño
const Pais = ({ e }) => <b className={css.pais} style={{ '--mide': Math.max(...embajada(e).split(' ').map(mide)) }}>{embajada(e)}</b>

// Los visados, cada uno con su forma y su tinta, y a lápiz los que faltan. l: lo que da visados(). a: de quién es; de ahí sale cómo cae cada sello
export function Visados({ l, a }) {
  return <ul className={css.visados}>{l.map((v, i) => {
    const s = semilla(a.toLowerCase() + v.id)
    return <li key={v.id} style={{ '--gira': `${s % 15 - 7}deg`, '--corre': `${(s >>> 5) % 13 - 6}px`, '--turno': i }}>{v.falta ? <Falta v={v} /> : <Visado v={v} />}</li>
  })}</ul>
}

function Falta({ v: { que, ruta, de } }) {
  const [titulo, dice] = FALTAN[que], T = /^(#|\/api\/)/.test(ruta) ? 'a' : Link // a X se va recargando la página, y lo de esta misma lo abre Tramites
  return <T className={css.falta} href={ruta}><span>{de ?? titulo}</span><span className="lapiz">{dice}</span></T>
}

function Visado({ v }) {
  const aro = useId()
  if (v.que === 'constitucion') return (
    <svg className={`${css.sello} ${css.constitucion}`} viewBox="0 0 200 200" role="img" aria-label="Ha firmado la Constitución">
      <defs><path id={aro} d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1 -156 0" /></defs>
      <g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="96" strokeWidth="5" /><circle cx="100" cy="100" r="69" strokeWidth="2.4" /></g>
      <Escudo x="46" y="44" width="108" height="108" hueco="var(--papel-claro)" />
      <text fill="currentColor"><textPath href={`#${aro}`} textLength="478">Ha firmado la Constitución •</textPath></text>
    </svg>
  )
  if (v.que === 'gana') return <div className={css.gana}><Lacre className={css.lacre} /><p>Ha ganado <Grande>{v.dice}</Grande> {v.de}</p></div>
  const sello = <p className={`${css.sello} ${css[v.que]}`}>{{
    entrada: () => <><span>{v.e || v.p && v.p !== FUERA ? 'Entrada por' : 'Entrada'}</span> {v.e ? <Pais e={v.e} /> : <Grande>{v.p && v.p !== FUERA ? sitio(v.p) : 'de fuera'}</Grande>} {v.t && <time dateTime={v.t}>{fecha.format(new Date(v.t))}</time>}</>,
    embajada: () => <><span>{v.suya ? 'Abre la embajada en' : 'Al frente de la embajada en'}</span> <Pais e={v.e} /></>,
    abrio: () => <><span>Inauguró la embajada en</span> <Pais e={v.e} /> <time dateTime={v.t}>{fecha.format(new Date(v.t))}</time></>,
    voto: () => <><Grande>Ha votado</Grande> <span>{v.de}</span></>,
    candidatura: () => <><span>{v.de}</span> <Grande>{`«${v.dice}»`}</Grande> <span>{votos(v.votos)}</span></>,
    ideas: () => <><span>Ha propuesto</span> <Grande>{v.cuantas === 1 ? 'Una idea' : `${v.cuantas} ideas`}</Grande> <span>{firmas(v.firmas)}</span></>,
    firmas: () => <><span>Ha firmado</span> <Grande>{v.cuantas === 1 ? 'Una idea' : `${v.cuantas} ideas`}</Grande></>,
  }[v.que]()}</p>
  return ['embajada', 'abrio'].includes(v.que) ? <Link className={css.lleva} href={ruta(v.e)}>{sello}</Link> : sello
}
