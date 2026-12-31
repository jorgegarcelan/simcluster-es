import { useEffect, useRef, useState } from 'react'
import { cuantoMas, sinAbrir } from '../../lib/comun/buzon.js'
import { numeroDnia } from '../../lib/comun/dnia.js'
import { enLargo, sitio } from '../../lib/comun/embajadas.js'
import { num } from '../../lib/comun/panel.js'
import { rutaDePostal } from '../../lib/comun/postales.js'
import { abre, useBuzon } from '../comun/buzon.js'
import { Retrato } from '../comun/Retrato.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { Sobre } from '../diseno/Sobre.jsx'
import { Va } from '../panel/piezas.jsx'
import { Postal } from '../postales/Postal.jsx'
import css from './buzon.module.css'

const corta = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' }), dia = t => corta.format(new Date(t)).replace('.', ''), DE_ENTRADA = 5
const aqui = ruta => ruta.startsWith('/perfil') ? ruta.slice(7) || '#tramites' : ruta // lo que ya está en esta página

// El buzón: de chapa amarilla, con las cartas de pie dentro, una detrás de otra, y en el labio, de quién es. Al pulsar una, se abre. g: de quién es
export function Buzon({ g, falla, pide }) {
  const { cartas: l, leidas } = useBuzon(), [abierta, ponAbierta] = useState(null), [todas, ponTodas] = useState(false), quedan = l ? sinAbrir(l, leidas) : [], hay = l?.slice(0, todas ? undefined : DE_ENTRADA) ?? []
  const lee = c => { ponAbierta({ ...c, mas: cuantoMas(c, leidas[c.id]) }); abre([c]) }
  return (
    <section className={css.buzon} aria-labelledby="buzon">
      <div className={css.frente}>
        <Escudo className={css.escudo} hueco="var(--amarillo)" />
        <h2 id="buzon">Buzón</h2>
        <p role="status">{falla && !l ? 'No se ha podido recoger el correo' : !l ? 'Recogiendo el correo…' : !quedan.length ? 'Está todo abierto' : quedan.length === 1 ? 'Una carta sin abrir' : `${num(quedan.length)} cartas sin abrir`}</p>
      </div>
      <div className={css.hueco}>
        <ul>{hay.map((c, i) => {
          const nueva = leidas[c.id] !== c.v
          return <li key={c.id} style={{ '--detras': Math.min(hay.length - 1 - i, 4) }}><button type="button" className={nueva ? css.nueva : ''} onClick={() => lee(c)}>
            <img src="/bandera.svg" width="60" height="40" alt="" />
            <span><span>{c.de}</span><b>{c.asunto}</b>{nueva && <span className="oculto">, sin abrir</span>}</span>
            {c.pendiente ? <em>Pendiente</em> : c.t && <time dateTime={c.t}><Matasellos /><span>{dia(c.t)}</span></time>}
          </button></li>
        })}</ul>
      </div>
      <div className={css.labio}>
        <p className={css.placa} aria-hidden="true"><b>@{g.a}</b>{g.p && <><br />{sitio(g.p, g.e)}</>}</p>
        <div>
          {falla && !l && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
          {l?.length > DE_ENTRADA && <button className="enlace" type="button" aria-expanded={todas} onClick={() => ponTodas(!todas)}>{todas ? 'Ver menos' : `Ver las ${l.length}`}</button>}
          {g.j && <Va a="/postales" className="enlace">Escribir una postal</Va>}
          {quedan.length > 1 && <button className="enlace" type="button" onClick={() => abre(quedan)}>Dar todas por abiertas</button>}
        </div>
      </div>
      {abierta && <Carta c={abierta} g={g} otra={quedan[0]} lee={lee} cierra={() => ponAbierta(null)} />}
    </section>
  )
}

// El matasellos: el aro, que rodea la fecha, y las ondas que cruzan el sobre
const Matasellos = () => <svg viewBox="0 0 96 48" aria-hidden="true"><circle cx="72" cy="24" r="22.5" /><circle cx="72" cy="24" r="19.5" /><path d="M2 14q6 -5 12 0t12 0t12 0t10 -2M2 21q6 -5 12 0t12 0t12 0t9 -1M2 28q6 -5 12 0t12 0t12 0t9 -1M2 35q6 -5 12 0t12 0t12 0t11 0" /></svg>

// Una carta abierta, que sale de su sobre: papel con membrete, el asunto, lo que cuenta y el tampón de salida. otra: la siguiente que queda sin abrir
function Carta({ c, g, otra, lee, cierra }) {
  const ref = useRef(null), papel = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  useEffect(() => { ref.current.scrollTop = 0; papel.current.focus({ preventScroll: true }) }, [c.id])
  const p = c.postal && { ...c.postal, de: c.postal.de.a, para: g.a, donde: g.p && [g.p, g.e] }
  return (
    <dialog className={css.carta} ref={ref} onClose={cierra} onClick={e => { if (e.target === ref.current) ref.current.close() }} aria-labelledby="asunto">
      {p ? <article className={css.postal} ref={papel} tabIndex={-1} key={c.id}>
        <h2 id="asunto" className="oculto">{c.asunto}</h2>
        <Postal d={p} />
        <div className={css.contesta}><Va a={c.haz[1]} className="boton">{c.haz[0]}</Va><Va a={rutaDePostal(p.id)} className="boton hueco">Publicarla o romperla</Va></div>
      </article> : <Sobre abierto key={c.id} de={c.de} a={`@${g.a}`} donde={g.p ? sitio(g.p, g.e) : 'Donde esté'} sello={c.pendiente && 'Urgente'} className={css.salida}>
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
      </Sobre>}
      <div className={css.mandos}>
        <button className="boton hueco" type="button" onClick={() => ref.current.close()}>Cerrar</button>
        {otra && <button className="boton hueco" type="button" onClick={() => lee(otra)}>Abrir la siguiente<Icono de="va" /></button>}
      </div>
    </dialog>
  )
}
