import { useEffect, useRef, useState } from 'react'
import { cuantoMas, sinAbrir } from '../../lib/comun/buzon.js'
import { numeroDnia } from '../../lib/comun/dnia.js'
import { enLargo } from '../../lib/comun/embajadas.js'
import { num } from '../../lib/comun/panel.js'
import { abre, useBuzon } from '../comun/buzon.js'
import { Retrato } from '../comun/Retrato.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { Va } from '../panel/piezas.jsx'
import css from './buzon.module.css'

const corta = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' }), dia = t => corta.format(new Date(t)).replace('.', ''), DE_ENTRADA = 5
const aqui = ruta => ruta.startsWith('/perfil') ? ruta.slice(7) || '#tramites' : ruta // lo que ya está en esta página

// El buzón: amarillo, con su ranura, y las cartas debajo. Mientras quede alguna sin abrir, asoma un sobre. g: de quién es
export function Buzon({ g, falla, pide }) {
  const { cartas: l, leidas } = useBuzon(), [abierta, ponAbierta] = useState(null), [todas, ponTodas] = useState(false), quedan = l ? sinAbrir(l, leidas) : []
  const lee = c => { ponAbierta({ ...c, mas: cuantoMas(c, leidas[c.id]) }); abre([c]) }
  return (
    <section className={css.buzon} aria-labelledby="buzon">
      <div className={css.frente}>
        <h2 id="buzon">Buzón</h2>
        <p role="status">{falla && !l ? 'No se ha podido recoger el correo' : !l ? 'Recogiendo el correo…' : !quedan.length ? 'Está todo abierto' : quedan.length === 1 ? 'Una carta sin abrir' : `${num(quedan.length)} cartas sin abrir`}</p>
        <Escudo className={css.escudo} hueco="var(--amarillo)" />
        <div className={css.boca} aria-hidden="true"><i className={quedan.length ? css.asoma : ''} /><b /></div>
      </div>
      {l && <ul>{l.slice(0, todas ? undefined : DE_ENTRADA).map(c => {
        const nueva = leidas[c.id] !== c.v
        return <li key={c.id}><button type="button" className={nueva ? css.nueva : ''} onClick={() => lee(c)}>
          <Sobre abierto={!nueva} />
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

const Sobre = ({ abierto }) => (
  <svg className={css.sobre} viewBox="0 0 48 40" aria-hidden="true">
    {abierto ? <><path d="M3 16L24 2L45 16V38H3Z" /><path className={css.dentro} d="M9 9H39V26H9Z" /><path d="M3 16L24 29L45 16V38H3Z" /></>
      : <><path d="M3 8H45V38H3Z" /><path d="M3 38L19 22M45 38L29 22" /><path d="M3 8L24 26L45 8" /><circle cx="24" cy="25" r="5.5" /></>}
  </svg>
)

// Una carta abierta: papel con membrete, el asunto, lo que cuenta y el tampón de salida. otra: la siguiente que queda sin abrir
function Carta({ c, g, otra, lee, cierra }) {
  const ref = useRef(null), papel = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  useEffect(() => { ref.current.scrollTop = 0; papel.current.focus({ preventScroll: true }) }, [c.id])
  return (
    <dialog className={css.carta} ref={ref} onClose={cierra} onClick={e => { if (e.target === ref.current) ref.current.close() }} aria-labelledby="asunto">
      <article className={css.papel} key={c.id} ref={papel} tabIndex={-1}>
        <header><Escudo hueco="var(--papel-claro)" /><p><b>República del Simcluster</b>{c.de}</p>{c.t && <time dateTime={c.t}>{enLargo(c.t)}</time>}</header>
        <p className={css.para}>Para @{g.a}, DNIA {numeroDnia(g.n)}</p>
        <h2 id="asunto">{c.asunto}</h2>
        {c.cita && <blockquote className="libro">«{c.cita}»</blockquote>}
        {c.dice.map(t => <p className="libro" key={t}>{t}</p>)}
        {c.mas && <p className={css.mas}>{c.mas}</p>}
        {c.gente && <ul className={css.gente}>{c.gente.slice(0, 10).map(x => <li key={x.a}><Va a={x.ver} aria-label={`@${x.a}`} title={`@${x.a}`}><Retrato de={x} width="40" height="50" /></Va>{c.gente.length === 1 && x.k}</li>)}</ul>}
        <div className={css.cierre}>
          <Va a={aqui(c.haz[1])} className="boton" onClick={() => ref.current.close()}>{c.haz[0]}</Va>
          <p className={css.tampon} aria-hidden="true">Registro de salida<b>{c.pendiente ? 'Urgente' : c.t ? dia(c.t) : 'Sin fecha'}</b></p>
        </div>
      </article>
      <div className={css.mandos}>
        <button className="boton hueco" type="button" onClick={() => ref.current.close()}>Cerrar</button>
        {otra && <button className="boton hueco" type="button" onClick={() => lee(otra)}>Abrir la siguiente<Icono de="va" /></button>}
      </div>
    </dialog>
  )
}
