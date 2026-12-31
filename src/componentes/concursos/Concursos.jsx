'use client'
import Link from 'next/link'
import { reglas } from '../../lib/comun/bases.js'
import { abre, cierra, concurso, CONCURSOS, enOrden, esDinero, primera, quedan, sePresenta } from '../../lib/comun/concursos.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { Dinero } from '../comun/Dinero.jsx'
import { useParticipa, votos } from '../comun/participa.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import vitrina from '../diseno/vitrina.module.css'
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
      <div className={css.debajo}>
        <Siguiente />
        <Tarjeta id="reglas" icono="registro" titulo="Las reglas" className={css.reglas}><ul>{reglas().map(r => <li key={r}>{r}</li>)}</ul></Tarjeta>
      </div>
    </main>
  )
}

// El cartel de una convocatoria: en la vitrina, cómo es lo que va primero o lo que se va a cambiar; al lado, qué se pide, cómo va y sus fechas. Al cerrarse lleva el lacre, y si se aplaza, el tampón y se queda en gris
export function Cartel({ c, de, avisos }) {
  const l = de?.candidaturas ?? [], cerrado = de && !de.abierto, aplazado = !!c.espera && !!c.aplazado, va = primera(c, l), salen = cerrado ? [va].filter(Boolean) : l.slice(0, 3)
  // Votar y presentarse son dos botones, y cada uno lleva a su sitio. Mientras no se sabe cómo va, salen los dos
  const mia = l.some(x => x.mia), otras = !de || l.some(x => !x.mia), papeleta = dice => [dice, '#papeleta'], presentarse = ['Presentarse', '#presentarse']
  const botones = cerrado ? [['Ver cómo quedó', '']]
    : c.espera ? [!sePresenta(c) ? ['Ver las bases', '#bases'] : l.length ? papeleta('Ver las candidaturas') : presentarse]
    : [(otras || mia) && papeleta(otras && !l.some(x => x.votada) ? 'Votar' : 'Ver cómo va'), !mia && presentarse].filter(Boolean)
  return (
    <li className={css.cartel} data-cerrado={cerrado || undefined} data-aplazado={aplazado || undefined}><div>
      <div className={`${vitrina.vitrina} ${css.vitrina}`}>
        {va?.imagenes ? <Galeria x={va} destacada /> : esDinero(c) ? <Dinero x={va} /> : <Muestra c={c} va={va} />}
        <Avisos l={avisos} className={css.avisos} />
      </div>
      <div className={css.convoca}>
        <div className={css.trata}><div><h2>{c.titulo}</h2><p className={`libro ${css.pide}`}>{c.que} {c.gana}</p></div>{aplazado && <p className="tampon">Aplazado</p>}</div>
        {de && (salen.length ? <div className={css.recuento}>
          {l.length > 1 && <p>{cerrado ? `Hubo ${l.length} candidaturas.` : `Hay ${l.length} candidaturas${l.length > salen.length ? `. Estas ${salen.length} van primero` : ''}.`}</p>}
          <ol className={cerrado ? css.resultado : ''}>{salen.map(x => <li key={x.texto}><b>{x.texto}</b><span>{x.votos === undefined ? 'Ha ganado' : votos(x.votos)}</span></li>)}</ol>
        </div>
          : cerrado ? <p className={css.nadie}>{l.length ? 'Se cerró sin votos.' : 'No se presentó nadie.'}</p>
          : sePresenta(c) && <p className={css.nadie}>No se ha presentado nadie todavía. {c.plantillas && <Link href={`/concursos/${c.id}#plantillas`}>Ver las plantillas</Link>}</p>)}
        <div className={css.cuando}>
          <Fechas c={c} sabe={!!de} cerrado={cerrado} />
          <div className={css.botones}>{botones.map(([dice, donde], n) => <Link key={dice} className={n || aplazado ? 'boton hueco' : 'boton'} href={`/concursos/${c.id}${donde}`} aria-label={`${dice}: ${c.titulo}`}>{dice}</Link>)}</div>
        </div>
        {cerrado && <Lacre className={css.lacre} />}
      </div>
    </div></li>
  )
}

// Cuándo se abre y cuándo se cierra, en una línea, con el día de hoy en su sitio. sabe: si ya se sabe cómo va; hasta entonces no se dice qué día es
function Fechas({ c, sabe, cerrado }) {
  if (cerrado) return <p className={css.cerro}>Se cerró el {cierra(c)}.</p>
  const n = sabe && quedan(c.espera ? c.desde : c.hasta), dias = `${n} ${n === 1 ? 'día' : 'días'}`
  const hoy = n > 0 && ['Hoy', `${c.espera ? n === 1 ? 'Falta' : 'Faltan' : n === 1 ? 'Queda' : 'Quedan'} ${dias}`, true]
  const empieza = c.desde && [c.aplazado && c.espera ? 'Se vuelve a votar' : c.espera ? 'Se abre' : 'Se abrió', abre(c)]
  const l = [...c.espera ? [hoy, empieza] : [empieza, hoy], ['Se cierra', cierra(c)]].filter(Boolean)
  return <ol className={css.fechas}>{l.map(([que, cuando, es]) => <li key={que} className={es ? css.hoy : ''}><b>{que}</b><span>{cuando}</span></li>)}</ol>
}

// Lo que se enseña mientras no hay un diseño que vaya primero: el ejemplo, que es lo que se va a cambiar, con la plantilla detrás, o un papel con lo que va ganando a lápiz
function Muestra({ c, va }) {
  const de = !va && c.ejemplo?.[0], otra = c.plantillas?.[0]
  if (!de) return <p className={`hoja lapiz ${css.papel}`}>{va?.texto ?? 'Por decidir'}</p>
  const foto = ({ mide: [width, height] }, src) => <img src={`/plantillas/${src}`} width={width} height={height} alt="" loading="lazy" decoding="async" />
  return (
    <figure className={css.muestra}>
      <div>{otra && foto(otra, `${otra.id}.svg`)}{foto(de, `${de.id}.webp`)}</div>
      <figcaption>{de.titulo}.{otra && <> Detrás, <Link href={`/concursos/${c.id}#plantillas`}>la plantilla</Link> para el tuyo.</>}</figcaption>
    </figure>
  )
}
