import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { domicilio } from '../../lib/comun/embajadas.js'
import { puede, ROLES } from '../../lib/comun/equipo.js'
import { Retrato } from '../comun/Retrato.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { Provincias } from '../portada/Provincias.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Confirma, Filtros, Nueva, useHaz } from './Cosa.jsx'
import { Quien } from './Hecho.jsx'
import { enDireccion, enProvincia, filtra, QUIENES } from './quienes.js'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const CUANTAS = 50 // las que se pintan de una vez
const madrid = mas => new Intl.DateTimeFormat('es', { day: 'numeric', timeZone: 'Europe/Madrid', ...mas }), dia = madrid({ month: 'long', year: 'numeric' }), corto = madrid({ month: 'short' })
const personas = n => n === 1 ? '1 persona' : `${n} personas`

// Quién está en la lista y qué cuentas están vetadas. Lo que se ha elegido va en la dirección, para que siga igual al ir atrás desde una ficha
export function Personas({ yo, nuevo }) {
  const q = useSearchParams(), [f, ponF] = useState(() => Object.fromEntries(['que', 'busca', 'quienes', 'provincia'].map(c => [c, q.get(c) ?? '']))), vetos = puede(yo.rol, 'quitar')
  // Al elegir, y no en un efecto: al cargar iría antes que el de Next, le borraría lo que guarda en el historial y «atrás» no repintaría la página
  const pon = c => v => { const x = { ...f, [c]: v }; ponF(x); history.replaceState(null, '', enDireccion(x) || location.pathname) }
  return <>
    <Cabeza de="pais" titulo="Personas">{vetos && <Tramos nombre="Qué se ve" opciones={[['', 'En la lista'], ['vetos', 'Cuentas vetadas']]} vale={f.que} pon={pon('que')} />}</Cabeza>
    {vetos && f.que === 'vetos' ? <Vetos /> : <Lista f={f} pon={pon} esNueva={g => g.n !== yo.n && nuevo.esNuevo(g)} />}
  </>
}

function Lista({ f, pon, esNueva }) {
  const { r, falla, pide } = useTrae('personas'), [hasta, ponHasta] = useState(CUANTAS), todas = r?.personas ?? [], l = filtra(todas, f), aqui = enProvincia(todas, f.provincia), { que, ...elegido } = f
  useEffect(() => ponHasta(CUANTAS), [f])
  return <>
    <Filtros nombre="Arroba, número, cargo o provincia" busca={f.busca} pon={pon('busca')}>
      <select aria-label="Quiénes" value={f.quienes} onChange={e => pon('quienes')(e.target.value)}>{Object.entries(QUIENES).map(([id, [texto, son]]) => <option key={id} value={id}>{texto}{r && ` (${aqui.filter(son).length})`}</option>)}</select>
      <Provincias aria-label="Provincia" nada="Todas las provincias" autoComplete="off" required={false} value={f.provincia} onChange={e => pon('provincia')(e.target.value)} />
    </Filtros>
    <section className={`hoja ${css.papel}`} aria-label="Quién está en la lista">
      {!l.length || falla ? <Estado falla={falla} r={r} pide={pide} nada="No hay nadie así." /> : <>
        <p role="status" className={css.cuantas}>{personas(l.length)}</p>
        <ul className={`${css.gente} ${css.enteras}`}>{l.slice(0, hasta).map(g => (
          <li key={g.n}>
            <Retrato de={g} width="40" height="50" loading="lazy" />
            <p><Link href={`/administracion/personas/${g.n}${enDireccion(elegido)}`} prefetch={false}>@{g.a}</Link>{esNueva(g) && <Nueva />}{g.k ? <span>{g.k}</span> : <span className="lapiz">Sin cargo</span>}</p>
            <p>{domicilio(g.p, g.e) ?? <span className="lapiz">Sin provincia</span>}{!g.m && <span>No sale en el mapa</span>}{!g.j && <span className="lapiz">No ha entrado con X</span>}</p>
            <p>{g.rol && <b>{ROLES[g.rol]}</b>}DNIA {g.n}<span>{g.t ? `Desde el ${corto.format(new Date(g.t))}` : 'Desde el primer día'}</span></p>
          </li>
        ))}</ul>
        {l.length > hasta && <button className="boton hueco" type="button" onClick={() => ponHasta(hasta + CUANTAS)}>Ver más</button>}
      </>}
    </section>
  </>
}

// De quien se ha vetado solo queda su cuenta de X, y con ella se le encuentra ahí aunque haya cambiado de arroba. Si no se sabía cuál era, queda la arroba hasta que alguien intenta entrar con ella
function Vetos() {
  const { r, falla, pide } = useTrae('personas?vetos'), [levanta, aviso] = useHaz('administracion/personas', 'PUT', pide)
  return <>
    {aviso}
    <section className={`hoja ${css.papel}`} aria-label="Cuentas vetadas">
      {!r?.vetos.length || falla ? <Estado falla={falla} r={r} pide={pide} nada="No hay ninguna cuenta vetada." /> : <ul className={`${css.gente} ${css.sinFoto}`}>{r.vetos.map(v => <Veto key={v.n} v={v} levanta={levanta} />)}</ul>}
    </section>
  </>
}
function Veto({ v, levanta }) {
  return (
    <li>
      <p><b>DNIA {v.n}</b>{v.a ? <a href={`https://x.com/${v.a}`}>@{v.a}</a> : <a href={`https://x.com/i/user/${v.cuenta}`}>Ver su cuenta en X</a>}</p>
      <p>Desde el {dia.format(new Date(v.t))}<span><Quien p={v.quien} tras="por" /></span></p>
      {v.levanta && <Confirma que="Levantar el veto" haz={() => levanta({ n: v.n, veto: false }, `La cuenta que tenía el DNIA ${v.n} ya puede volver a entrar, con otro número.`)}>Sí, levantarlo</Confirma>}
    </li>
  )
}
