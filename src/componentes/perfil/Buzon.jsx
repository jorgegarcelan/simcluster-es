import { useEffect, useRef, useState } from 'react'
import { cuantoMas, sinAbrir } from '../../lib/comun/buzon.js'
import { numeroDnia } from '../../lib/comun/dnia.js'
import { enLargo, sitio } from '../../lib/comun/embajadas.js'
import { num } from '../../lib/comun/panel.js'
import { abre, useBuzon } from '../comun/buzon.js'
import { Retrato } from '../comun/Retrato.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { Sobre } from '../diseno/Sobre.jsx'
import { Va } from '../panel/piezas.jsx'
import css from './buzon.module.css'

const corta = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' }), dia = t => corta.format(new Date(t)).replace('.', ''), DE_ENTRADA = 5
const aqui = ruta => ruta.startsWith('/perfil') ? ruta.slice(7) || '#tramites' : ruta // lo que ya está en esta página

// El buzón: amarillo, con su ranura. Encima, la carta que toca abrir, en su sobre y con las que van detrás; al pulsarla se abre. Debajo, todas. g: de quién es
export function Buzon({ g, falla, pide }) {
  const { cartas: l, leidas } = useBuzon(), [abierta, ponAbierta] = useState(null), [todas, ponTodas] = useState(false), quedan = l ? sinAbrir(l, leidas) : [], arriba = quedan[0] ?? l?.[0]
  const lee = c => { ponAbierta({ ...c, mas: cuantoMas(c, leidas[c.id]) }); abre([c]) }
  return (
    <section className={css.buzon} aria-labelledby="buzon">
      <div className={css.frente}>
        <Escudo className={css.escudo} hueco="var(--amarillo)" />
        <h2 id="buzon">Buzón</h2>
        <p role="status">{falla && !l ? 'No se ha podido recoger el correo' : !l ? 'Recogiendo el correo…' : !quedan.length ? 'Está todo abierto' : quedan.length === 1 ? 'Una carta sin abrir' : `${num(quedan.length)} cartas sin abrir`}</p>
        <div className={css.boca} aria-hidden="true" />
        {arriba && <button type="button" className={`${css.monton} ${quedan.length ? '' : css.abierta}`} tabIndex={-1} aria-hidden="true" onClick={() => lee(arriba)}>
          {quedan.slice(1, 3).map(c => <i key={c.id} />)}
          <Sobre de={arriba.de} a={`@${g.a}`} donde={g.p ? sitio(g.p, g.e) : 'Donde esté'} sello={arriba.pendiente && 'Urgente'} className={css.sobre}><div className={css.asoma}><b>{arriba.asunto}</b></div></Sobre>
        </button>}
      </div>
      {l && <ul>{l.slice(0, todas ? undefined : DE_ENTRADA).map(c => {
        const nueva = leidas[c.id] !== c.v
        return <li key={c.id}><button type="button" className={nueva ? css.nueva : ''} onClick={() => lee(c)}>
          <Sobrecito abierto={!nueva} urge={c.pendiente} />
          <span><span>{c.de}</span><b>{c.asunto}</b>{nueva && <span className="oculto">, sin abrir</span>}</span>
          {c.pendiente ? <em>Pendiente</em> : c.t && <time dateTime={c.t}>{dia(c.t)}</time>}
        </button></li>
      })}</ul>}
      <div className={css.pie}>
        {falla && !l && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
        {l?.length > DE_ENTRADA && <button className="enlace" type="button" aria-expanded={todas} onClick={() => ponTodas(!todas)}>{todas ? 'Ver menos' : `Ver las ${l.length} cartas`}</button>}
        {quedan.length > 1 && <button className="enlace" type="button" onClick={() => abre(quedan)}>Dar todas por abiertas</button>}
      </div>
      {abierta && <Carta c={abierta} g={g} otra={quedan[0]} lee={lee} cierra={() => ponAbierta(null)} />}
    </section>
  )
}

// El mismo sobre, en pequeño: con su ventanilla y, si urge, su tampón. Abierto, se le ve la solapa por dentro
const Sobrecito = ({ abierto, urge }) => (
  <svg className={css.sobrecito} viewBox={abierto ? '0 2 56 42' : '0 14 56 31'} aria-hidden="true">
    {abierto && <path className={css.solapa} d="M3 17L9 4H47L53 17Z" />}
    <path d="M3 17H53V41Q53 42 52 42H4Q3 42 3 41Z" />
    <path className={css.quita} d="M7 21H15V24H7Z" /><path className={css.pone} d="M7 24H15V27H7Z" />
    <rect className={css.ventanilla} x="7" y="30" width="24" height="8" rx="2" /><path className={css.letra} d="M10 33H22M10 35.5H18" />
    {urge && <path className={css.urge} d="M37 22L49 20.5L49.6 26L37.6 27.5Z" />}
  </svg>
)

// Una carta abierta, que sale de su sobre: papel con membrete, el asunto, lo que cuenta y el tampón de salida. otra: la siguiente que queda sin abrir
function Carta({ c, g, otra, lee, cierra }) {
  const ref = useRef(null), papel = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  useEffect(() => { ref.current.scrollTop = 0; papel.current.focus({ preventScroll: true }) }, [c.id])
  return (
    <dialog className={css.carta} ref={ref} onClose={cierra} onClick={e => { if (e.target === ref.current) ref.current.close() }} aria-labelledby="asunto">
      <Sobre abierto key={c.id} de={c.de} a={`@${g.a}`} donde={g.p ? sitio(g.p, g.e) : 'Donde esté'} sello={c.pendiente && 'Urgente'} className={css.salida}>
      <article className={css.papel} ref={papel} tabIndex={-1}>
        <header><Escudo hueco="var(--papel-claro)" /><p><b>República del Simcluster</b>{c.de}</p>{c.t && <time dateTime={c.t}>{enLargo(c.t)}</time>}</header>
        <p className={css.para}>Para @{g.a}, DNIA {numeroDnia(g.n)}</p>
        <h2 id="asunto">{c.asunto}</h2>
        {c.cita && <blockquote className="libro">«{c.cita}»</blockquote>}
        {c.dice.map(t => <p className="libro" key={t}>{t}</p>)}
        {c.mas && <p className={css.mas}>{c.mas}</p>}
        {c.gente && <ul className={css.gente}>{c.gente.slice(0, 10).map(x => <li key={x.a}><Va a={x.ver} aria-label={`@${x.a}`} title={`@${x.a}`}><Retrato de={x} width="40" height="50" /></Va>{c.gente.length === 1 && x.k}</li>)}</ul>}
        <div className={css.cierre}>
          <Va a={aqui(c.haz[1])} className="boton" onClick={() => ref.current.close()}>{c.haz[0]}</Va>
          <p className={css.tampon} aria-hidden="true">Registro de salida<b>{c.t ? dia(c.t) : 'Sin fecha'}</b></p>
        </div>
      </article>
      </Sobre>
      <div className={css.mandos}>
        <button className="boton hueco" type="button" onClick={() => ref.current.close()}>Cerrar</button>
        {otra && <button className="boton hueco" type="button" onClick={() => lee(otra)}>Abrir la siguiente<Icono de="va" /></button>}
      </div>
    </dialog>
  )
}
