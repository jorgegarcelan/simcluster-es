import { useState } from 'react'
import { esDinero, enFrase, primera } from '../../lib/comun/concursos.js'
import { aQueVa } from '../../lib/comun/constitucion.js'
import { embajada, pais, ruta, sitio } from '../../lib/comun/embajadas.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { boletin, enX, num, numero } from '../../lib/comun/panel.js'
import { Dinero } from '../comun/Dinero.jsx'
import { firmas, votos } from '../comun/participa.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { Firma } from '../diseno/Firma.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { Barrita, Parte, Tarjeta, Va } from './piezas.jsx'
import css from './panel.module.css'

const enMadrid = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid' }), dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
const cuando = (t, ahora) => { const d = enMadrid.format(new Date(t)); return d === enMadrid.format(ahora) ? 'Hoy' : d === enMadrid.format(ahora - 864e5) ? 'Ayer' : dia.format(new Date(t)) }

// Lo que dice cada anuncio y a dónde lleva: [texto, verbo, ruta]
const ANUNCIOS = {
  alta: ({ quien: { p, e, k, ver } }) => [`${sitio(p, e) ? `se empadrona en ${sitio(p, e)}` : 'llega sin decir de dónde'}${k ? ` como ${k}` : ' y espera destino'}.`, 'Dar la bienvenida', a => enX(`Damos la bienvenida a @${a} a la República del Simcluster${k ? `, que llega como ${k}` : ''}.`, ver?.split('?')[0] ?? '/panel')],
  embajada: ({ e }) => [`abre la embajada en ${embajada(e)}${embajada(e) === pais(e) ? '' : ` (${pais(e)})`}.`, 'Verla', () => ruta(e)],
  candidatura: ({ texto, concurso }) => [`presenta «${texto}» a concurso.`, 'Ver las candidaturas', () => `/concursos/${concurso}`],
  idea: ({ articulo }) => [`${articulo ? 'presenta una enmienda a la Constitución' : 'propone una idea'}.`, 'Leerla', () => '/ideas'],
}

// Lo que acaba de pasar, lo que se puede firmar y cómo va el concurso. firma: la firma de verdad, y devuelve lo que ha pasado si algo va mal
export function Actualidad({ g, c, concursos, firma }) {
  const l = boletin(c, concursos)
  return (
    <Parte id="pasa" titulo="Qué está pasando" clase={css.tres}>
      <Tarjeta titular="h3" id="boletin" icono="boletin" titulo="Boletín Oficial" dice={`BOS núm. ${numero(c.ahora)}`} className={css.boletin}>
        {l.length ? <ol>{l.map(x => { const [dice, verbo, va] = ANUNCIOS[x.que](x), { a, ver } = x.quien, soy = mismaArroba(a, g?.a); return (
          <li key={x.id}>
            <Retrato de={x.quien} width="40" height="50" loading="lazy" />
            <div><p>{ver ? <Va a={ver}>@{a}</Va> : <b>@{a}</b>} {dice}</p><p><time dateTime={x.t}>{cuando(x.t, c.ahora)}</time>{!(soy && x.que === 'alta') && <Va a={va(a)}>{verbo}</Va>}</p></div>
          </li>
        ) })}</ol> : <p>Hoy no ha pasado nada. Se puede arreglar.</p>}
        <div className={css.pie}><Va a="/boletin" className={css.haz}>Leer el número de hoy<Icono de="va" /></Va></div>
      </Tarjeta>
      {c.ideas && <PorFirmar g={g} ideas={c.ideas} firma={firma} />}
      {c.concurso && <Concurso v={c.concurso} />}
    </Parte>
  )
}

// La idea que menos firmas tiene de las que puedes firmar. Al firmarla se queda a la vista, con tu firma, hasta que se pide otra
function PorFirmar({ g, ideas, firma }) {
  const [vista, ponVista] = useState(null), [ocupado, ponOcupado] = useState(false), [mal, ponMal] = useState(null)
  const libres = ideas.filter(i => !i.mia && !i.firmada).toSorted((x, y) => x.firmas - y.firmas), i = ideas.find(x => x.id === vista) ?? libres[0], queda = libres.find(x => x.id !== i?.id)
  if (!i) return <Tarjeta titular="h3" id="firma" icono="firma" titulo="Pendiente de firma"><p>{ideas.length ? 'Lo has firmado todo. Falta que propongas algo.' : 'Nadie ha propuesto nada todavía.'}</p><div className={css.pie}><Va a="/ideas" className="boton">{ideas.length ? 'Proponer algo' : 'Proponer la primera'}</Va></div></Tarjeta>
  const pulsa = async () => { if (ocupado) return; ponOcupado(true); ponMal(null); ponVista(i.id); const no = await firma(i); ponOcupado(false); if (no) ponMal(no) }
  return (
    <Tarjeta titular="h3" id="firma" icono="firma" titulo="Pendiente de firma" className={css.firmas}>
      <p className={`libro ${css.texto}`}>{i.texto}</p>
      <p>{i.articulo ? aQueVa(i.articulo) : ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA}. De {i.ver ? <Va a={i.ver}>@{i.a}</Va> : `@${i.a}`}.</p>
      <ul className={css.renglones} aria-label="Quién la ha firmado">{i.ultimas.slice(-3).map(a => <li key={a}><Firma a={a} tuya={mismaArroba(a, g?.a)} /></li>)}</ul>
      <p role="status">{mal ?? (i.firmada ? `Firmada. Ya lleva ${firmas(i.firmas)}.` : i.firmas ? `Lleva ${firmas(i.firmas)}.` : 'Sin firmas todavía. La primera sería la tuya.')}</p>
      <div className={css.pie}>
        {!g?.j ? <Va a="/api/x" className="boton">Entrar con X y firmar</Va> : i.firmada ? queda && <button className="boton" type="button" onClick={() => ponVista(queda.id)}>Leer otra</button> : <button className="boton" type="button" onClick={pulsa} disabled={ocupado}>Firmar aquí</button>}
        <Va a="/ideas" className={css.haz}>Ver todas<Icono de="va" /></Va>
      </div>
    </Tarjeta>
  )
}

// Cómo va el concurso abierto. Del segundo se dice cuánto le falta, que es lo que mueve a votar
function Concurso({ v }) {
  const l = v.candidaturas, va = primera(v, l), segunda = va && l[1], falta = segunda && va.votos - segunda.votos, voto = l.some(x => x.votada)
  return (
    <Tarjeta titular="h3" id="concurso" icono={esDinero(v) ? 'moneda' : 'voto'} titulo={v.titulo} className={css.concurso}>
      {va?.imagenes && <Va a={`/concursos/${v.id}`} aria-label={`Ver «${va.texto}», que va primera`} className={css.dibujo}><Dinero x={va} aria-hidden="true" /></Va>}
      {l.length ? <ol>{l.slice(0, 3).map(x => <li key={x.id}><b>{x.texto}</b><span>{votos(x.votos)}</span><Barrita v={va ? x.votos / va.votos : 0} /></li>)}</ol> : <p className={`libro ${css.texto}`}>No se ha presentado nadie. Hoy ganaría cualquiera.</p>}
      <p className={css.plazo}><b>{num(v.quedan)}</b> {v.quedan === 1 ? 'día' : 'días'} para que se cierre. {segunda && (falta ? `A «${segunda.texto}» le ${falta === 1 ? 'falta un voto' : `faltan ${num(falta)} votos`} para empatar.` : 'Van empatadas las dos primeras.')}</p>
      <div className={css.pie}><Va a={`/concursos/${v.id}${l.length ? '#papeleta' : '#presentarse'}`} className="boton" aria-label={!l.length || voto ? undefined : `Votar ${enFrase(v)}`}>{!l.length ? 'Presentarse' : voto ? 'Ver cómo va' : 'Votar'}</Va></div>
    </Tarjeta>
  )
}
