'use client'
import Link from 'next/link'
import { reglas } from '../../lib/comun/bases.js'
import { cierra, concurso, CONCURSOS, cuandoSeVota, enOrden, esDinero, primera, quedan, sePresenta } from '../../lib/comun/concursos.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { Dinero } from '../comun/Dinero.jsx'
import { useParticipa, votos } from '../comun/participa.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import panel from '../panel/panel.module.css'
import { Tarjeta } from '../panel/piezas.jsx'
import { Galeria } from './Galeria.jsx'
import { Siguiente } from './Siguiente.jsx'
import css from './concursos.module.css'

// Todos los concursos, con cómo va cada uno. l: su fecha y si están abiertos, para que salgan ya en orden mientras llega cómo van
export function Concursos({ l }) {
  const { todo, falla, pide } = useParticipa('concursos'), avisos = useAvisosAqui().filter(x => x.que !== 'abierto') // que hay concursos ya lo dice la página
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="participa" titulo="Concursos" dice={<>Lo que gana se usa, y se escribe en la <Link href="/constitucion">Constitución</Link></>} />
      {falla && <p role="status" className={panel.falla}>No se ha podido cargar cómo van. <button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
      <ul className={css.carteles}>{enOrden(todo?.concursos ?? l ?? CONCURSOS).map(c => <Cartel key={c.id} c={concurso(c.id, todo?.concursos ?? l)} de={todo?.concursos.find(x => x.id === c.id)} avisos={avisos.filter(x => x.concurso === c.id)} />)}</ul>
      <Siguiente />
      <Tarjeta id="reglas" icono="registro" titulo="Las reglas" className={css.reglas}><ul>{reglas().map(r => <li key={r}>{r}</li>)}</ul></Tarjeta>
    </main>
  )
}

// El cartel de una convocatoria: en la vitrina, cómo es lo que va primero o lo que se va a cambiar; debajo, qué se pide, cómo va y cuánto falta. Al cerrarse lleva el lacre, y si se aplaza, el tampón
export function Cartel({ c, de, avisos }) {
  const l = de?.candidaturas ?? [], cerrado = de && !de.abierto, va = primera(c, l), salen = cerrado ? [va].filter(Boolean) : l.slice(0, 3), dias = de && !cerrado && quedan(c.espera ? c.desde : c.hasta)
  // Votar y presentarse son dos botones, y cada uno lleva a su sitio. Mientras no se sabe cómo va, salen los dos
  const mia = l.some(x => x.mia), otras = !de || l.some(x => !x.mia), papeleta = dice => [dice, '#papeleta'], presentarse = ['Presentarse', '#presentarse']
  const botones = cerrado ? [['Ver cómo quedó', '']]
    : c.espera ? [!sePresenta(c) ? ['Ver las bases', '#bases'] : l.length ? papeleta('Ver las candidaturas') : presentarse]
    : [(otras || mia) && papeleta(otras && !l.some(x => x.votada) ? 'Votar' : 'Ver cómo va'), !mia && presentarse].filter(Boolean)
  return (
    <li className={css.cartel}><div>
      <div className={css.vitrina}>
        {va?.imagenes ? <Galeria x={va} destacada /> : esDinero(c) ? <Dinero x={va} /> : <Muestra c={c} va={va} />}
        <Avisos l={avisos} className={css.avisos} />
      </div>
      <div className={css.convoca}>
        <h2>{c.titulo}</h2>
        <div className={css.trata}><p className={`libro ${css.pide}`}>{c.que} {c.gana}</p>{c.espera && c.aplazado && <p className="tampon">Aplazado</p>}</div>
        {de && (salen.length ? <ol className={cerrado ? css.resultado : ''}>{salen.map(x => <li key={x.texto}><b className={cerrado ? 'libro' : 'lapiz'}>{x.texto}</b><span>{x.votos === undefined ? 'Ha ganado' : votos(x.votos)}</span></li>)}</ol>
          : cerrado ? <p className={css.nadie}>{l.length ? 'Se cerró sin votos.' : 'No se presentó nadie.'}</p>
          : <>{sePresenta(c) && <p className={css.nadie}>No se ha presentado nadie todavía.</p>}{c.plantillas && <Plantillas c={c} />}</>)}
        <div className={css.plazo}>
          {dias > 0 && <b aria-hidden="true">{dias}</b>}
          <p>{dias > 0 && <><span className="oculto">Faltan {dias} </span>{dias === 1 ? 'día' : 'días'}. </>}{!de ? ' ' : c.espera ? cuandoSeVota(c) : `${cerrado ? 'Se cerró el' : 'Se vota hasta el'} ${cierra(c)}.`}{l.length > 1 && ` ${cerrado ? 'Hubo' : 'Hay'} ${l.length} candidaturas.`}</p>
          <div className={css.botones}>{botones.map(([dice, donde], n) => <Link key={dice} className={n ? 'boton hueco' : 'boton'} href={`/concursos/${c.id}${donde}`} aria-label={`${dice}: ${c.titulo}`}>{dice}</Link>)}</div>
        </div>
        {cerrado && <Lacre className={css.lacre} />}
      </div>
    </div></li>
  )
}

// Lo que se enseña mientras no hay un diseño que vaya primero: el ejemplo, que es lo que se va a cambiar, o un papel con lo que va ganando a lápiz
function Muestra({ c, va }) {
  const de = !va && c.ejemplo?.[0]
  if (!de) return <p className={`hoja lapiz ${css.papel}`}>{va?.texto ?? 'Por decidir'}</p>
  const [width, height] = de.mide
  return <figure className={css.muestra}><img src={`/plantillas/${de.id}.webp`} width={width} height={height} alt="" loading="lazy" decoding="async" /><figcaption>{de.titulo}</figcaption></figure>
}

// Para ir preparándolo: las plantillas, en pequeño
const Plantillas = ({ c }) => (
  <Link href={`/concursos/${c.id}#plantillas`} className={css.plantillas}>
    {c.plantillas.slice(0, 4).map(({ id, mide: [width, height] }) => <img key={id} src={`/plantillas/${id}.svg`} width={width} height={height} alt="" loading="lazy" decoding="async" />)}
    <span>Ver las plantillas</span>
  </Link>
)
