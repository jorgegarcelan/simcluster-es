import Link from 'next/link'
import { useId } from 'react'
import { embajada, FUERA, ruta, sitio } from '../../lib/comun/embajadas.js'
import { semilla } from '../../lib/comun/grabado.js'
import { FORMULAS } from '../../lib/comun/jura.js'
import { firmas, votos } from '../comun/participa.js'
import { Escudo } from '../diseno/Escudo.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { mide } from '../diseno/mide.js'
import css from './visados.module.css'

const fecha = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Madrid' })
// Lo que se puede hacer todavía. de: de qué concurso
const FALTAN = { pais: () => 'Decir en qué país vives', constitucion: () => 'Firmar la Constitución', jura: () => 'Jurar el cargo', voto: de => `Votar en «${de}»`, candidatura: de => `Presentarte a «${de}»`, ideas: () => 'Proponer una idea', firmas: () => 'Firmar una idea' }
const Grande = ({ children: t }) => <b style={{ '--mide': mide(t) }}>{t}</b>
// El nombre de un país puede ser muy largo. Va en las líneas que haga falta, y la palabra más ancha dice a qué tamaño
const Pais = ({ e }) => <b className={css.pais} style={{ '--mide': Math.max(...embajada(e).split(' ').map(mide)) }}>{embajada(e)}</b>

// Los visados, cada uno con su forma y su tinta y, al pie, a lápiz, lo que falta. l: lo que da visados(). a: de quién es; de ahí sale cómo cae cada sello
export function Visados({ l, a }) {
  const faltan = l.filter(v => v.falta)
  return <>
    <Tintas />
    <ul className={css.visados}>{l.filter(v => !v.falta).map((v, i) => {
      const s = semilla(a.toLowerCase() + v.id)
      return <li key={v.id} style={{ '--gira': `${s % 15 - 7}deg`, '--corre': `${(s >>> 5) % 17 - 8}px`, '--turno': i, '--tinta-sello': `url(#tinta-${s % 3})` }}><Visado v={v} /></li>
    })}</ul>
    {faltan.length > 0 && <div className={css.faltan}><h3>Te falta</h3><ul>{faltan.map(({ id, que, ruta, de }) => {
      const T = /^(#|\/api\/)/.test(ruta) ? 'a' : Link // a X se va recargando la página, y lo de esta misma lo abre Tramites
      return <li key={id}><T className="lapiz" href={ruta}>{FALTAN[que](de)}</T></li>
    })}</ul></div>}
  </>
}

// La tinta de un sello no entra igual en todo el papel: hay zonas flojas, motas sin tinta y el borde sale mordido. Tres almohadillas, para que no se repita
const Tintas = () => <svg className={css.tintas} width="0" height="0" aria-hidden="true">{[3, 11, 28].map((s, i) => (
  <filter key={s} id={`tinta-${i}`} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed={s} result="presion" /><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed={s} result="fibra" />
    <feDisplacementMap in="SourceGraphic" in2="fibra" scale="1" xChannelSelector="R" yChannelSelector="G" result="mordido" />
    <feColorMatrix in="presion" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 0" result="floja" /><feColorMatrix in="fibra" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 6 0 0 -1.4" result="motas" />
    <feComposite in="mordido" in2="floja" operator="in" /><feComposite in2="motas" operator="in" />
  </filter>
))}</svg>

function Visado({ v }) {
  const aro = useId()
  if (v.que === 'constitucion') return (
    <svg className={`${css.sello} ${css.constitucion}`} viewBox="0 0 200 200" role="img" aria-label="Ha firmado la Constitución">
      <defs><path id={aro} d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1 -152 0" /></defs>
      <g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="97" strokeWidth="3.5" /><circle cx="100" cy="100" r="64" strokeWidth="5" strokeDasharray="1.6 4.8" /><circle cx="100" cy="100" r="57" fill="currentColor" stroke="none" /></g>
      <Escudo x="53" y="52" width="94" height="94" color="var(--papel-claro)" hueco="var(--rojo-oscuro)" />
      <text fill="currentColor"><textPath href={`#${aro}`} textLength="466">Ha firmado la Constitución ★</textPath></text>
    </svg>
  )
  if (v.que === 'gana') return <div className={css.gana}><Lacre className={css.lacre} /><p>Ha ganado <Grande>{v.dice}</Grande> {v.de}</p></div>
  const cuando = v.t && <time dateTime={v.t}>{fecha.format(new Date(v.t))}</time>
  const sello = <p className={`${css.sello} ${css[v.que]}`}>{{
    // Como el de la aduana: el escudo, por dónde, una flecha que entra y la fecha
    entrada: () => <><span className={css.banda}><Escudo hueco="var(--boli)" />{v.e || v.p && v.p !== FUERA ? 'Entrada por' : 'Entrada'}<svg className={css.flecha} viewBox="0 0 24 20" aria-hidden="true"><path d="M1 10H15M10 5L15 10L10 15M13 1H23V19H13" /></svg></span> {v.e ? <Pais e={v.e} /> : <Grande>{v.p && v.p !== FUERA ? sitio(v.p) : 'de fuera'}</Grande>} {cuando}</>,
    embajada: () => <><span>{v.suya ? 'Abre la embajada en' : 'Al frente de la embajada en'}</span> <Pais e={v.e} /></>,
    abrio: () => <><span>Inauguró la embajada en</span> <Pais e={v.e} /> {cuando}</>,
    jura: () => <><span>Ha tomado posesión</span> <b>«{FORMULAS[v.f]}»</b> {cuando}</>,
    voto: () => <><svg className={css.casilla} viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 1.5H22.5V22.5H1.5ZM6 6L18 18M18 6L6 18" /></svg><span><b>Ha votado</b> {v.de}</span></>,
    candidatura: () => <><span>{v.de}</span> <Grande>{`«${v.dice}»`}</Grande> <span>{votos(v.votos)}</span></>,
    ideas: () => <><span>Ha propuesto</span> <Grande>{v.cuantas === 1 ? 'Una idea' : `${v.cuantas} ideas`}</Grande> <span>{firmas(v.firmas)}</span></>,
    firmas: () => <><span>Ha firmado</span> <Grande>{v.cuantas === 1 ? 'Una idea' : `${v.cuantas} ideas`}</Grande></>,
  }[v.que]()}</p>
  return ['embajada', 'abrio'].includes(v.que) ? <Link className={css.lleva} href={ruta(v.e)}>{sello}</Link> : sello
}
