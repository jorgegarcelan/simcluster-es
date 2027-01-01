'use client'
import { useEffect, useRef, useState } from 'react'
import { arroba } from '../../lib/comun/arroba.js'
import { MENSAJE, MENSAJES, publica, rutaDePostal } from '../../lib/comun/postales.js'
import { fallo, manda } from '../comun/participa.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba, refresca, useYo, yo as ponYo } from '../comun/sesion.js'
import citar from '../citaciones/citaciones.module.css'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import vitrina from '../diseno/vitrina.module.css'
import panel from '../panel/panel.module.css'
import { Va } from '../panel/piezas.jsx'
import { Postal } from './Postal.jsx'
import css from './postales.module.css'

const NUEVAS = 6
// Escribir una postal. gente: la del mapa, por orden de llegada. a: la arroba que viene escrita
export function Escribir({ gente, a: de }) {
  const yo = useYo(), [texto, ponTexto] = useState(de), [m, ponM] = useState(MENSAJE), [estado, ponEstado] = useState({}), enviada = useRef(null); useEffect(() => { refresca() }, [])
  const a = arroba(texto), g = a && gente.find(x => mismaArroba(x.a, a)), soy = !!a && mismaArroba(a, yo?.a), dentro = !!yo?.j, sitio = yo?.p, vale = g && !soy, { ocupado, mal, va } = estado
  const nuevas = gente.filter(x => !mismaArroba(x.a, yo?.a)).slice(-NUEVAS).toReversed()
  const cambia = f => x => { f(x); ponEstado({}) }
  useEffect(() => { if (va) enviada.current?.focus() }, [va])
  const envia = async e => {
    e.preventDefault(); if (!vale || !dentro || !sitio || ocupado) return
    ponEstado({ ocupado: true }); const [ok, r] = await manda('postales', 'POST', { para: g.a, m }); if (r.error === 'fuera') ponYo(null)
    ponEstado(ok ? { va: { id: r.id, para: g.a, p: yo.p, e: yo.e, m, t: new Date().toISOString() } } : { mal: fallo(r) })
  }
  const d = va ? { ...va, de: yo?.a ?? '', donde: g && [g.p, g.e] } : { p: sitio ?? '44', e: yo?.e, de: yo?.a ?? 'tú', para: g?.a ?? a ?? undefined, donde: g?.p && [g.p, g.e], m }
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="participa" titulo="Manda una postal" dice="Sale de donde vives y le llega a su buzón" />
      <div className={citar.citar}>
        {va ? <div className={`${panel.tarjeta} ${citar.impreso}`}>
          <h2 className={css.enviada} ref={enviada} tabIndex={-1}>Enviada a @{va.para}</h2>
          <p>{g?.j ? 'Ya está en su buzón.' : 'Todavía no ha entrado con X. La postal le espera en su buzón.'} Solo la veis las dos partes y quien tenga su enlace.</p>
          <div className={citar.envia}>
            <a className="boton" href={publica(va)} target="_blank" rel="noopener">Publicarla en X</a>
            <button className="boton hueco" type="button" onClick={() => { ponTexto(''); ponEstado({}) }}>Escribir otra</button>
          </div>
          <Va a={rutaDePostal(va.id)}>Ver la postal</Va>
        </div> : <form className={`${panel.tarjeta} ${citar.impreso}`} onSubmit={envia}>
          <div>
            <label htmlFor="a">Para quién</label>
            <input id="a" value={texto} onChange={e => cambia(ponTexto)(e.target.value)} maxLength="200" placeholder="@arroba" autoComplete="off" autoCapitalize="off" spellCheck="false" aria-describedby="dice" />
            <p id="dice" role="status">{!texto.trim() ? '' : !a ? <span className="mal">Eso no es una arroba. Lleva letras, números y guiones bajos, y no pasa de 15.</span>
              : soy ? 'Esa arroba es la tuya. Escribe a otra persona.'
              : !g ? <>@{a} no sale en el mapa. <Va a={`/citaciones?a=${a}`}>Citarle para que venga</Va></>
              : !g.j ? `@${g.a} todavía no ha entrado con X. La postal le espera en su buzón.` : ''}</p>
            {!texto.trim() && nuevas.length > 0 && <div className={css.nuevas} role="group" aria-label="Las últimas personas en llegar">
              <p>O a quien acaba de llegar</p>
              <ul>{nuevas.map(x => <li key={x.a}><button type="button" title={`@${x.a}`} aria-label={`@${x.a}`} onClick={() => ponTexto(`@${x.a}`)}><Retrato de={x} width="40" height="50" /></button></li>)}</ul>
            </div>}
          </div>
          <Tramos lista rotulo nombre="Qué le dices" opciones={Object.entries(MENSAJES)} vale={m} pon={cambia(ponM)} className={citar.motivos} />
          <div className={citar.envia}>
            {yo && dentro && !sitio ? <Va a="/perfil#sitio" className="boton">Decir dónde vives</Va> : yo === null || yo && !dentro ? <a className="boton" href="/api/x">Entrar con X</a>
              : <button className="boton" type="submit" disabled={!vale || ocupado || !dentro}>{ocupado ? 'Echándola al buzón…' : 'Mandar la postal'}</button>}
            <p>{yo && dentro && !sitio ? 'La postal sale de ahí.' : yo === null || yo && !dentro ? 'Hace falta para firmarla.' : 'Una al día a cada persona.'}</p>
          </div>
          {mal && <p className="mal" role="alert">{mal}</p>}
        </form>}
        <div className={`${vitrina.vitrina} ${citar.muestra}`}><Postal d={d} /></div>
      </div>
    </main>
  )
}
