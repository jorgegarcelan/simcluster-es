import Link from 'next/link'
import { cuando, cuentaEncuesta, enSuPost, queDia, resultado, rutaDeEncuesta, votos } from '../../lib/comun/barometro.js'
import { Va } from '../comun/Va.jsx'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Cix } from '../diseno/Cix.jsx'
import vitrina from '../diseno/vitrina.module.css'
import panel from '../panel/panel.module.css'
import css from './barometro.module.css'

// Las encuestas del CIX: la que se está votando, el último resultado y, debajo, los anteriores. Lo pinta el servidor, así que al navegador no llega nada que no se vea
// l: las que hay, de más nueva a más vieja, como las da barometro.js. cual: la del enlace, si se ha llegado por uno. ahora: qué hora es
export function Barometro({ l, cual, ahora }) {
  const abiertas = l.filter(e => !e.cerrada), cerradas = l.filter(e => e.cerrada), grande = cerradas.find(e => e.id === cual) ?? cerradas[0], antes = cerradas.filter(e => e !== grande)
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="estado" logo={<Cix />} titulo="El barómetro del CIX" dice="Centro de Investigaciones de X. Se vota allí y el resultado sale aquí." />
      {l.length > 0 ? <div className={`${css.ahora} ${grande && abiertas.length ? css.dos : ''}`}>
        {grande && <Resultado e={grande} />}
        {abiertas.length > 0 && <div className={css.abiertas}>{abiertas.map(e => <Abierta key={e.id} e={e} ahora={ahora} />)}</div>}
      </div> : <section className={`${panel.tarjeta} ${css.nada}`}><h2>Ahora no hay ninguna encuesta</h2><p>Cuando haya una, se vota en X y el resultado se queda aquí.</p></section>}
      {antes.length > 0 && <section className={css.antes} aria-labelledby="anteriores">
        <h2 id="anteriores">{grande === cerradas[0] ? 'Los anteriores' : 'Los demás'}</h2>
        <ul>{antes.map(e => <li key={e.id} className={panel.tarjeta}><h3><Link href={rutaDeEncuesta(e.id)} prefetch={false}>{e.pregunta}</Link></h3><Barras e={e} /><p>{votos(e.votos)} en X</p></li>)}</ul>
      </section>}
    </main>
  )
}

// Con dos respuestas, dos trozos, cada uno con el ancho que le toca. Con más no cabrían los nombres, y van en barras
const Resultado = ({ e }) => (
  <article className={`${vitrina.vitrina} ${css.ultimo}`}>
    <header><p>Resultado del {queDia(e.hasta)}</p><h2>{e.pregunta}</h2></header>
    {e.opciones.length === 2 && e.votos > 0 ? <ul className={css.trozos}>{resultado(e).map(r => <li key={r.que} data-gana={r.gana || undefined} style={{ flexGrow: r.n }}><b>{r.que}</b> <span>{r.parte}</span></li>)}</ul> : <Barras e={e} />}
    <footer><p>{e.votos ? <b>{votos(e.votos)} en X.</b> : 'No ha votado nadie.'}</p><Va a={cuentaEncuesta(e)} className="boton hueco">Contarlo en X</Va></footer>
  </article>
)
// La barra de la más votada va entera, y las demás, en proporción
function Barras({ e }) {
  const l = resultado(e), tope = Math.max(1, ...l.map(r => r.n))
  return <ul className={css.barras}>{l.map(r => <li key={r.que} data-gana={r.gana || undefined}><b>{r.que}</b> <span>{r.parte}</span><i style={{ width: `${100 * r.n / tope}%` }} aria-hidden="true" /></li>)}</ul>
}
// De la que está abierta no se dice quién va ganando: no se sabe ni en el servidor
function Abierta({ e, ahora }) {
  const pasada = Date.parse(e.hasta) <= ahora
  return (
    <section className={`${panel.tarjeta} ${css.abierta}`}>
      <p><b>{pasada ? 'Recién cerrada' : 'Abierta ahora'}</b></p><h2>{e.pregunta}</h2>
      <ul>{e.opciones.map(([que]) => <li key={que}>{que}</li>)}</ul>
      <p>{votos(e.votos)}. {pasada ? 'X está acabando de contar. El resultado sale aquí en unos minutos.' : `Cierra ${cuando(e.hasta, ahora)} y entonces se ve el resultado.`}</p>
      <Va a={enSuPost(e.id)} className="boton">{pasada ? 'Verla en X' : 'Votar en X'}</Va>
    </section>
  )
}
