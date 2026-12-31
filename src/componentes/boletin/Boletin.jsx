'use client'
import { useEffect } from 'react'
import { cercanos, fechaDe, rutaDelNumero } from '../../lib/comun/boletin.js'
import { aQueVa } from '../../lib/comun/constitucion.js'
import { embajada, FUERA, ruta, sitio } from '../../lib/comun/embajadas.js'
import { enX, num } from '../../lib/comun/panel.js'
import { rutaDe } from '../../lib/comun/provincias.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba, refresca, useYo } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Icono } from '../diseno/Icono.jsx'
import panel from '../panel/panel.module.css'
import { Tarjeta, Va } from '../panel/piezas.jsx'
import css from './boletin.module.css'

const entero = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }), corto = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' })
const mayuscula = t => t[0].toUpperCase() + t.slice(1), ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI'], CABEN = 12
const personas = n => n === 1 ? 'una persona' : `${num(n)} personas`
const Quien = ({ de }) => de.ver ? <Va a={de.ver}>@{de.a}</Va> : <b>@{de.a}</b>
const vive = ({ p, e }) => !p ? 'que todavía no ha dicho dónde vive' : p === FUERA && e ? <>que vive fuera, en <Va a={ruta(e)}>{embajada(e)}</Va></> : <>que vive en <Va a={p === FUERA ? '/embajadas' : rutaDe(p)}>{sitio(p)}</Va></>

// Un número del BOS. x: lo que da elNumero(). salio: en qué número salió cada persona. ultimo: el de hoy
export function Boletin({ x, salio, ultimo }) {
  const g = useYo(), soy = a => mismaArroba(a, g?.a); useEffect(() => { refresca() }, [])
  const { n, altas, embajadas, ideas, candidaturas } = x, nombradas = altas.filter(a => a.k), mio = g && salio[g.a.toLowerCase()], nada = !altas.length && !embajadas.length && !ideas.length && !candidaturas.length
  // Cada apartado: [título, lo que lleva: [clave, si es de quien mira, texto, de quién es la foto], lo que se añade al final]
  const apartados = [
    ['Altas en el padrón', altas.map(a => [a.a, soy(a.a), <>Se da de alta a <Quien de={a} />, {vive(a)}.</>, a])],
    ['Nombramientos', nombradas.map(a => [a.a, soy(a.a), <>Se nombra a <Quien de={a} /> <b>{a.k}</b>.</>]), 'No consta que nadie lo haya pedido.'],
    ['Relaciones exteriores', embajadas.map(m => [m.e, soy(m.de.a), <><Quien de={m.de} /> abre la embajada en <Va a={ruta(m.e)}>{embajada(m.e)}</Va>.</>])],
    ['Disposiciones', ideas.map(i => [i.id, soy(i.de.a), <>{i.articulo ? aQueVa(i.articulo) : 'Se somete a firma'}, a propuesta de <Quien de={i.de} />: <Va a="/ideas" className={css.cita}>«{i.texto}»</Va></>])],
    ['Concursos', candidaturas.map(c => [c.id, soy(c.de.a), <><Quien de={c.de} /> presenta <Va a={`/concursos/${c.concurso}`}>«{c.texto}»</Va> para {c.para}.</>])],
    ['Anuncios', [['vacias', false, x.vacias ? <>{x.vacias === 1 ? 'Queda una provincia' : `Quedan ${x.vacias} provincias`} sin nadie. Se ofrece alojamiento, porque sobra. <Va a="/provincias">Ver cuáles</Va></> : 'Hay gente en las 52 provincias. Se busca aparcamiento.']]],
  ].filter(([, l]) => l.length)
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="estado" />
      <div className={css.dos}>
        <article className={css.numero} aria-label={`Número ${n}`}>
          <header>
            <Escudo hueco="var(--fondo)" />
            <h1>Boletín Oficial <span>del Simcluster</span></h1>
            <p className={css.sigla}>BOS</p>
            <div className={css.fecha}><p><b>Núm. {n}</b></p><p><time dateTime={x.t}>{mayuscula(entero.format(new Date(x.t)))}</time></p></div>
          </header>
          {!nada && <nav className={css.sumario} aria-label="Sumario"><p><b>Sumario</b></p><ol>{apartados.map(([titulo, l], i) => <li key={titulo}><a href={`#${ROMANOS[i]}`}>{ROMANOS[i]}. {titulo}<span>{num(l.length)}</span></a></li>)}</ol></nav>}
          {nada && <p className={css.nada}>{x.abierto ? 'Hoy no ha pasado nada todavía. Se puede arreglar.' : 'Ese día no pasó nada. Se publica igual.'}</p>}
          {apartados.map(([titulo, l, mas], i) => <section key={titulo} id={ROMANOS[i]} className={l.length > 1 ? css.columnas : ''}><h2><span>{ROMANOS[i]}. {titulo}</span></h2><Renglones l={l} />{mas && <p className="libro">{mas}</p>}</section>)}
          <p className={css.cierre}>{x.abierto ? `El país va por ${personas(x.personas)}, y el día no ha acabado.` : `El país cierra el día con ${personas(x.personas)}.`}</p>
          <p className={css.cve}><span>cve: BOS-{new Date(x.t).getUTCFullYear()}-{n}</span> <span>Verificable en republicadelsimcluster.tech{rutaDelNumero(n)}</span></p>
          <nav className={css.pasa} aria-label="Otros números">{n > 1 && <Va a={rutaDelNumero(n - 1)} className="boton hueco" rel="prev">Núm. {n - 1}</Va>}{n < ultimo && <Va a={rutaDelNumero(n + 1)} className="boton hueco" rel="next">Núm. {n + 1}</Va>}</nav>
        </article>
        <aside>
          {g !== undefined && <section className={`${panel.tarjeta} ${css.tuyo}`} aria-labelledby="tuyo">
            <h2 id="tuyo"><Icono de="sello" /><span>{!g ? 'Aquí puede salir tu nombre' : !mio ? 'No sales en ninguno' : mio === n ? 'Sales en este número' : `Saliste en el número ${mio}`}</span></h2>
            <p>{!g ? 'Quien entra en el país sale en el número de ese día, con su cargo.' : mio ? 'Tu alta es oficial.' : 'Aquí sale quien está en el mapa.'}</p>
            <div className={panel.pie}>{!g ? <a className="boton" href="/api/x">Entrar con X</a> : !mio ? <Va a="/perfil" className="boton">Salir en el mapa</Va> : mio === n ? <Va a={enX(`Ya es oficial: salgo en el BOS, el Boletín Oficial del Simcluster, número ${n}.`, rutaDelNumero(n))} className="boton">Contarlo en X</Va> : <Va a={rutaDelNumero(mio)} className="boton">Verlo</Va>}</div>
          </section>}
          <Tarjeta id="numeros" icono="boletin" titulo="Todos los números" dice={ultimo > 10 ? `${num(ultimo)} hasta hoy` : undefined}>
            <p>Sale uno al día, con lo que pasa en el país.</p>
            <ul className={css.numeros}>{cercanos(n, ultimo).map(m => <li key={m}><Va a={rutaDelNumero(m)} aria-current={m === n ? 'page' : undefined}><span aria-hidden="true">BOS</span><b><span className="oculto">Núm. </span>{m}</b><span>{m === ultimo ? 'Hoy' : corto.format(new Date(fechaDe(m)))}</span></Va></li>)}</ul>
          </Tarjeta>
          <Tarjeta id="salir" icono="firma" titulo="Salir en el de hoy">
            <p>Se publica lo que hagas: proponer una idea, presentarte a un concurso o abrir una embajada.</p>
            <div className={panel.pie}><Va a="/ideas" className="boton hueco">Proponer algo</Va></div>
          </Tarjeta>
        </aside>
      </div>
    </main>
  )
}

// Con muchos, los que no caben se despliegan. Si uno es de quien mira, llegan ya desplegados
function Renglones({ l }) {
  const pon = l => <ol>{l.map(([id, suyo, dice, foto]) => <li key={id} className={`${suyo ? css.tuya : ''} ${foto?.ver ? css.conFoto : ''}`}>{foto?.ver && <Retrato de={foto} width="40" height="50" loading="lazy" />}<p>{dice}</p></li>)}</ol>, resto = l.slice(CABEN)
  return <>{pon(l.slice(0, CABEN))}{resto.length > 0 && <details key={resto.some(([, suyo]) => suyo)} open={resto.some(([, suyo]) => suyo)}><summary>{resto.length === 1 ? 'Y otra más' : `Y ${num(resto.length)} más`}</summary>{pon(resto)}</details>}</>
}
