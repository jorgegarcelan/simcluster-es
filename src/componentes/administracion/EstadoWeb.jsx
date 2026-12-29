import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { fallo, manda } from '../comun/participa.js'
import { hora } from './Hecho.jsx'
import { Pregunta } from './Pregunta.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const TOPES = { busca: 'Búsquedas de tuits', cargos: 'Tuits leídos de un enlace', entradas: 'Entradas con X', ideas: 'Ideas', candidaturas: 'Candidaturas' }
const SERVICIOS = { base: 'Base de datos', almacen: 'Fotos y copias', x: 'X', ia: 'IA externa' }, COMO = { bien: 'Responde', mal: 'No responde', sinClave: 'Falta su clave', clave: 'No acepta la clave' }
const DIA = new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long' })
const cuando = (t, ahora) => { const d = DIA.format(new Date(t)); return `${d === DIA.format(ahora) ? 'Hoy' : `El ${d}`} a ${lasHoras(t)}` }
const lasHoras = t => { const h = hora(new Date(t)).replace(/^0/, ''); return `${h.startsWith('1:') ? 'la' : 'las'} ${h}` }
const NO_SE_SABE = 'No se sabe. El almacén no responde.', cuanto = t => `${t.van} de ${t.de}`

// Lo mismo en tres renglones, para el inicio
export function Resumen({ ahora }) {
  const { r, falla, pide } = useTrae('estado'), fuera = useTrae('estado?servicios'), mal = fuera.r?.servicios.filter(s => s.como !== 'bien') ?? [], tope = r && [...r.topes].sort((x, y) => y.van / y.de - x.van / x.de)[0]
  return (
    <section className={`hoja ${css.papel}`} aria-labelledby="estado">
      <h2 id="estado">Estado</h2>
      {!r || falla ? <Estado falla={falla} r={r} pide={pide} /> : <dl className={css.resumen}>
        <div><dt>Última copia</dt><dd>{!r.copias ? NO_SE_SABE : r.copias.t ? cuando(r.copias.t, ahora) : 'No hay ninguna'}{r.copias?.falta && r.copias.t && '. Falta la de esta noche'}</dd></div>
        <div><dt>El tope más cerca</dt><dd>{tope.van ? `${TOPES[tope.que]}, ${cuanto(tope)}` : 'Hoy no se ha gastado nada'}</dd></div>
        <div><dt>Servicios de fuera</dt><dd>{fuera.falla ? 'No se ha podido comprobar' : !fuera.r ? 'Comprobando…' : mal.length ? `Falla ${mal.map(s => SERVICIOS[s.id]).join(', ')}` : 'Responden todos'}</dd></div>
      </dl>}
      <p><Link href="/administracion/estado">Ver el estado</Link></p>
    </section>
  )
}

// Cómo está la web, y las dos cosas que se pueden hacer desde aquí: una copia y parar los cambios
export function EstadoWeb({ ahora }) {
  const { r, falla, pide } = useTrae('estado'), fuera = useTrae('estado?servicios'), [abierto, ponAbierto] = useState(false), [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState({}), aviso = useRef(null)
  useEffect(() => { if (dice.texto) aviso.current?.focus({ preventScroll: true }) }, [dice])
  const haz = async (en, metodo, datos, hecho, mientras) => {
    if (ocupado) return; ponOcupado(true); ponDice(mientras ? { en, texto: mientras } : {}); const [ok, q] = await manda('administracion/estado', metodo, datos); ponOcupado(false)
    if (!ok) return ponDice({ en, texto: fallo(q) }); ponAbierto(false); await pide(); ponDice({ en, texto: hecho })
  }
  const cierra = () => { flushSync(() => ponAbierto(false)); document.getElementById('parar')?.focus() }
  const fila = (id, titulo, texto, boton, dentro) => (
    <div className={css.dato}>
      <h3>{titulo}</h3><p>{texto}</p>{!dentro && boton && <div>{boton}</div>}{dentro}
      {dice.en === id && <p ref={aviso} tabIndex={-1} role="status" className={css.dice}>{dice.texto}</p>}
    </div>
  )
  if (!r || falla) return <><h1>Estado</h1><section className={`hoja ${css.papel}`} aria-label="Estado"><Estado falla={falla} r={r} pide={pide} /></section></>
  const { parados, copias, topes } = r, aCero = new Date(ahora); aCero.setUTCHours(24, 0, 0, 0)
  return <>
    <h1>Estado</h1>
    <section className={`hoja ${css.papel}`} aria-label="La web">
      <fieldset aria-disabled={ocupado}>
        {fila('cambios', 'Cambios', !parados ? 'Abiertos' : <><b>Parados{parados.t && ` desde ${cuando(parados.t, ahora).replace(/^El/, 'el').replace(/^Hoy/, 'hoy')}`}</b><span>Se puede mirar todo, pero nadie puede entrar con X ni cambiar nada, tampoco el equipo.</span></>,
          parados ? <button className="boton" type="button" onClick={() => haz('cambios', 'PUT', { parados: false }, 'Ya está. Queda apuntado en el registro.')}>Reanudarlos</button> : <button id="parar" className="boton hueco" type="button" onClick={() => { ponDice({}); ponAbierto(true) }}>Pararlos</button>,
          abierto && !parados && <Pregunta si="Sí, pararlos" haz={() => haz('cambios', 'PUT', { parados: true }, 'Ya está. Queda apuntado en el registro.')} no={cierra}>
            <b>¿Parar los cambios en toda la web?</b> Se podrá mirar todo, pero nadie podrá entrar con X, proponer, firmar, votar, cambiar lo suyo ni quitarse de la lista. El equipo tampoco podrá tocar nada. Para reanudarlos hace falta una sesión tuya que ya esté abierta, como esta: no la cierres.
          </Pregunta>)}
        {fila('copia', 'Última copia', !copias ? NO_SE_SABE : <>{copias.t ? cuando(copias.t, ahora) : 'No hay ninguna'}<span>{copias.t && copias.falta && <b>Falta la de esta noche. </b>}{copias.cuantas > 0 && `Hay ${copias.cuantas === 1 ? '1 guardada' : `${copias.cuantas} guardadas`}. `}Se hace una cada noche y se borran a las dos semanas.</span></>,
          <button className="boton hueco" type="button" onClick={() => haz('copia', 'POST', { copia: true }, 'Copia hecha.', 'Haciendo la copia…')}>Hacer una ahora</button>)}
      </fieldset>
    </section>
    <section className={`hoja ${css.papel}`} aria-labelledby="topes">
      <h2 id="topes">Topes de hoy</h2>
      <p>Son para toda la web. Vuelven a cero a {lasHoras(aCero)}.</p>
      <ul className={css.topes}>{topes.map(t => <li key={t.que}><span>{TOPES[t.que]}</span><span aria-hidden="true"><i style={{ width: `${Math.min(1, t.van / t.de) * 100}%` }} /></span><b>{cuanto(t)}{t.van >= t.de && ', lleno'}</b></li>)}</ul>
    </section>
    <section className={`hoja ${css.papel}`} aria-labelledby="servicios">
      <h2 id="servicios">Servicios de fuera</h2>
      {!fuera.r || fuera.falla ? <Estado falla={fuera.falla} r={fuera.r} pide={fuera.pide} /> : <>
        <dl className={css.resumen}>{fuera.r.servicios.map(s => <div key={s.id}><dt>{SERVICIOS[s.id]}</dt><dd>{COMO[s.como]}</dd></div>)}</dl>
        <button className="enlace" type="button" onClick={fuera.pide}>Comprobar otra vez</button>
      </>}
    </section>
  </>
}
