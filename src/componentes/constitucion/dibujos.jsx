import { useEffect, useState } from 'react'
import { cuenta } from '../../lib/comun/textoDeIdea.js'
import { firmas, votos } from '../comun/participa.js'
import { Escudo } from '../diseno/Escudo.jsx'
import { Celo, Grapa } from '../diseno/Pegado.jsx'
import css from './dibujos.module.css'

// Más cosas pegadas junto a los artículos: las que solo dibujan la broma. Las que enseñan datos del país están en anexos.jsx, y reciben lo mismo

// Lo que va haciendo la gente, en papel continuo de impresora. hechos: lo que contesta /api/fundadores
const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' })
const Registro = ({ hechos }) => hechos && <ol className={css.registro}>{hechos.toReversed().slice(0, 8).map(x => <li key={x.a + x.t}><b>{x.hizo}</b><span>{x.a}, {dia.format(new Date(x.t))}</span></li>)}</ol>

const Diccionario = () => (
  <div className={css.diccionario}><div className="libro">
    <p className={css.guias}><span>deployar</span><span>404</span><span>devops</span></p>
    <p><b>deployar.</b> (Del ing. <i>to deploy</i>). <b>1.</b> tr. Desplegar, pero con prisa. ‖ <b>2.</b> intr. Subir algo a producción y quedarse mirando. <i>Deployó un viernes y no se ha vuelto a saber.</i></p>
    <p><b>deprecar.</b> tr. Rogar que nadie use algo que usa todo el mundo.</p>
    <p><b>desarrollador, ra.</b> adj. Dicho de una persona: Que ya casi lo tiene. U. t. c. s.</p>
    <p><b>devops.</b> com. Persona a la que se llama de noche.</p>
  </div><svg viewBox="0 0 200 12" aria-hidden="true"><path d="M3 7C40 3 70 9 108 5S170 4 197 7" /></svg></div>
)

// La postal, por detrás
const Postal = () => (
  <div className={css.postal}>
    <p className="lapiz">Aquí funciona todo. Ojalá lo vieras. Te mandaría un enlace, pero no te va a abrir.</p>
    <div>
      <div className={css.franqueo}><img src="/bandera.svg" alt="" /><svg viewBox="0 0 150 90" aria-hidden="true"><circle cx="45" cy="45" r="41" /><circle cx="45" cy="45" r="25" /><path d="M86 22q9-7 18 0t18 0t18 0M89 34q9-7 18 0t18 0t18 0M90 46q9-7 18 0t18 0t18 0M89 58q9-7 18 0t18 0t18 0M86 70q9-7 18 0t18 0t18 0" /><text x="45" y="49.5">3000</text></svg></div>
      <ul className="lapiz"><li>A quien esté</li><li>127.0.0.1</li><li>Localhost</li></ul>
    </div>
  </div>
)

// La balanza, con una tecla en cada plato
const Balanza = () => (
  <svg className={css.balanza} viewBox="0 0 400 400" role="img" aria-label="Una balanza en equilibrio, con la tecla del tabulador en un plato y la barra espaciadora en el otro">
    <defs><pattern id="rayado" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 2H4" /></pattern></defs>
    <path className={css.sombreado} d="M200 74H209V336H200ZM140 352H270V364H140ZM52 266H122Q112 292 72 295ZM318 266H388Q378 292 338 295Z" />
    <path d="M191 74V336M209 74V336M191 120H209M191 128H209M191 300H209M191 308H209" />
    <path d="M168 336H232L240 352H160ZM140 352H260Q270 352 270 364H130Q130 352 140 352ZM118 364H282V378H118Z" />
    <path d="M200 24a11 11 0 1 1-.1 0M200 46V58M182 74Q200 52 218 74Z" />
    <path d="M66 92Q74 78 96 82Q150 90 186 74H214Q250 90 304 82Q326 78 334 92Q320 92 304 94Q250 102 214 90H186Q150 102 96 94Q80 92 66 92Z" />
    <path d="M66 92L12 266M66 92L66 262M66 92L120 266M334 92L280 266M334 92L334 262M334 92L388 266" strokeDasharray="5 2.5" />
    <path d="M6 266H126Q114 298 66 298Q18 298 6 266ZM274 266H394Q382 298 334 298Q286 298 274 266Z" />
    <g className={css.tecla}><path d="M36 222Q36 214 44 214H88Q96 214 96 222L102 258Q102 265 95 265H37Q30 265 30 258Z" /><rect x="41" y="217" width="50" height="36" rx="6" /><text x="48" y="240">Tab</text>
      <path d="M288 226Q288 218 296 218H372Q380 218 380 226L386 258Q386 265 379 265H289Q282 265 282 258Z" /><rect x="293" y="221" width="82" height="32" rx="6" /></g>
  </svg>
)

// El plano de la ventana de contexto
const Plano = () => (
  <div className={css.plano}><svg viewBox="0 0 400 440" role="img" aria-label="El plano de un piso de 200.000 tokens: la conversación es el salón, y el system prompt es un cuarto sin puerta">
    <g className={css.cuadros}><path d="M0 40H400M0 80H400M0 120H400M0 160H400M0 200H400M0 240H400M0 280H400M0 320H400M0 360H400M0 400H400M40 0V440M80 0V440M120 0V440M160 0V440M200 0V440M240 0V440M280 0V440M320 0V440M360 0V440" /></g>
    <path className={css.muro} d="M26 26H374V322H26ZM154 26V138H26M154 138H190M232 138H268V26M268 138H286M328 138H374" />
    <path className={css.ventana} d="M72 322H168M218 322H328M374 188V270M186 26H240" />
    <path d="M190 138V180A42 42 0 0 0 232 138M286 138V180A42 42 0 0 0 328 138M26 250H68A42 42 0 0 0 26 208" />
    <path d="M168 40H254V56H168ZM174 44H190V52H174M196 44H212V52H196M280 40H362M280 52H362M280 64H362M98 228H262V290H98ZM112 214H142V228M164 214H194V228M216 214H246V228M112 290V304H142V290M164 290V304H194V290M216 290V304H246V290M322 206H358V288H322ZM338 206V288" />
    <path d="M26 346H374M26 338V354M374 338V354" />
    <g><text x="90" y="80">System prompt</text><g className={css.chico}><text x="90" y="98">no se enseña</text><text x="180" y="274">160.000 tokens</text></g><text x="211" y="90">Herramientas</text><text x="321" y="90">Memoria</text><text x="180" y="256">Conversación</text></g>
    <text className={css.cota} x="200" y="350.5">200.000 tokens</text>
    <g className={css.cajetin}><text x="26" y="394">Ventana de contexto</text></g><g className={`${css.chico} ${css.pegado}`}><text x="26" y="416">Exterior y muy luminosa. Se vacía al llenarse.</text></g>
  </svg><Celo /></div>
)

// La hoja del calendario del próximo viernes. El día se mira ya en el navegador, porque la página se guarda hecha
function Calendario() {
  const [v, ponV] = useState(null); useEffect(() => { const d = new Date(); d.setDate(d.getDate() + (12 - d.getDay()) % 7); ponV(d) }, [])
  return <div className={css.calendario}><p>{v?.toLocaleDateString('es', { month: 'long', year: 'numeric' }) ?? ' '}</p><b>{v?.getDate() ?? ' '}</b><p className={css.viernes}>Viernes</p><p className="libro">San Rollback, patrón de los despliegues</p><p className="libro"><i>Viernes a las dos, no toques el código, por Dios.</i></p></div>
}

// El sobre con la papeleta a medio meter. Los votos que hay son los de verdad
function Sobre({ todo }) {
  const n = todo?.concursos.reduce((s, c) => s + c.candidaturas.reduce((t, x) => t + (x.votos ?? 0), 0), 0)
  return <div className={css.votacion}>
    <div className={css.sobre}><div className={css.papeleta}><p className="libro">Doy mi voto a</p><i /><i /></div><div className={css.frente}><Escudo /><p>República del Simcluster</p><p className="libro">Sobre de votación</p></div></div>
    <p className="lapiz">{n ? `en la urna hay ${votos(n)} y ningún nombre` : ' '}</p>
  </div>
}

// La muestra de la letra de los titulares, con sus medidas
const Letra = () => (
  <div className={css.letra}>
    <div className={css.muestra}><span>Ñ</span><span>ñ</span></div>
    <p className={css.nombre}>Special Gothic Expanded One</p>
    <p className={css.abecedario}>ABCDEFGHIJKLMN ÑOPQRSTUVWXYZ abcdefghijklmn ñopqrstuvwxyz 0123456789 +−</p>
    <p className={css.tampon}>No tocar</p>
  </div>
)

const COMENTADO = ['no tocar, funciona', 'y nadie sabe por qué', 'TODO: quitar esto en 2019', 'const version = 1', 'const version = 2', 'const version = 2.1', 'si borras esto se cae', 'el login']
const Derogado = () => <div className={css.derogado}><ol>{COMENTADO.map((t, i) => <li key={t} style={{ '--torcido': `${[-.8, .5, -.3, .9, -.6, .4, -.9, .3][i]}deg` }}><span>{'//'} {t}</span></li>)}<li>export default República</li></ol><Grapa /></div>

// Las primeras que caben en una hoja. Cada una ocupa sus renglones y tres más, que son los márgenes y quién la ha escrito
export const caben = (l, renglones) => l.filter(x => (renglones -= 3 + Math.ceil(cuenta(x.texto) / 32)) >= 0)

// Los demás artículos que se han propuesto. Si no hay, una hoja y un lápiz
const Propuestos = ({ suyas = [] }) => suyas.length > 1
  ? <ul className={css.propuestos}>{caben(suyas.slice(1), 17).map((x, i) => <li key={x.id} style={{ rotate: `${[-1.4, 1, -.6][i]}deg` }}><p className="libro">{x.texto}</p><p><b>@{x.a}</b> {x.firmas ? firmas(x.firmas) : ''}</p><Grapa /></li>)}</ul>
  : <svg className={css.lapiz} viewBox="0 0 400 360" aria-hidden="true"><path d="M70 40H330V330H70Z" /><path className={css.renglon} d="M98 96H302M98 136H302M98 176H302M98 216H302M98 256H240" /><g transform="rotate(-38 230 230)"><path d="M120 214H330V244H120L84 229ZM120 214Q128 221.5 120 229Q128 236.5 120 244M120 224H330M120 234H330M300 214V244M308 214V244M330 214H344Q352 214 352 222V236Q352 244 344 244H330" /><path className={css.mina} d="M84 229L97 223.6V234.4Z" /></g></svg>

export const DIBUJOS = { registro: Registro, diccionario: Diccionario, postal: Postal, balanza: Balanza, plano: Plano, calendario: Calendario, sobre: Sobre, letra: Letra, derogado: Derogado, propuestos: Propuestos }
