import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { puede, ROLES } from '../../lib/comun/equipo.js'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { Retira } from '../comun/Retira.jsx'
import { Retrato } from '../comun/Retrato.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { Provincias } from '../portada/Provincias.jsx'
import { esta, Filtros, useHaz } from './Cosa.jsx'
import { Quien } from './Hecho.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const CUANTAS = 50 // las que se pintan de una vez
const QUIENES = {
  '': ['Toda la lista', () => true], mapa: ['Salen en el mapa', g => g.m], fuera: ['No salen en el mapa', g => !g.m], sinx: ['No han entrado con X', g => !g.j],
  sincargo: ['No tienen cargo', g => !g.k], sinsitio: ['No tienen provincia', g => !g.p], equipo: ['Llevan la web', g => g.rol],
}
const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' })
const personas = n => n === 1 ? '1 persona' : `${n} personas`

// Quién está en la lista y qué cuentas están vetadas. Lo que se ha elegido va en la dirección, para que siga igual al ir atrás desde una ficha
export function Personas({ yo }) {
  const q = useSearchParams(), [f, ponF] = useState(() => Object.fromEntries(['que', 'busca', 'quienes', 'provincia'].map(c => [c, q.get(c) ?? '']))), vetos = puede(yo.rol, 'quitar')
  // Al elegir, y no en un efecto: al cargar iría antes que el de Next, le borraría lo que guarda en el historial y «atrás» no repintaría la página
  const pon = c => v => { const x = { ...f, [c]: v }, l = Object.entries(x).filter(([, v]) => v); ponF(x); history.replaceState(null, '', l.length ? `?${new URLSearchParams(l)}` : location.pathname) }
  return <>
    <h1>Personas</h1>
    {vetos && <Tramos className={css.vistas} nombre="Qué se ve" opciones={[['', 'En la lista'], ['vetos', 'Cuentas vetadas']]} vale={f.que} pon={pon('que')} />}
    {vetos && f.que === 'vetos' ? <Vetos /> : <Lista f={f} pon={pon} />}
  </>
}

function Lista({ f, pon }) {
  const { r, falla, pide } = useTrae('personas'), [hasta, ponHasta] = useState(CUANTAS), [, cumple] = QUIENES[f.quienes] ?? QUIENES[''], busca = f.busca.trim()
  const l = (r?.personas ?? []).filter(g => cumple(g) && (!f.provincia || g.p === f.provincia) && (String(g.n) === busca || esta(busca, g.a, g.k)))
  useEffect(() => ponHasta(CUANTAS), [f])
  return <>
    <Filtros nombre="Arroba, número o cargo" busca={f.busca} pon={pon('busca')}>
      <div><label htmlFor="quienes">Quiénes</label><select id="quienes" value={f.quienes} onChange={e => pon('quienes')(e.target.value)}>{Object.entries(QUIENES).map(([id, [texto]]) => <option key={id} value={id}>{texto}</option>)}</select></div>
      <div><label htmlFor="de-donde">Provincia</label><Provincias id="de-donde" nada="Todas" autoComplete="off" required={false} value={f.provincia} onChange={e => pon('provincia')(e.target.value)} /></div>
    </Filtros>
    <section className={`hoja ${css.papel}`} aria-label="Quién está en la lista">
      {!l.length || falla ? <Estado falla={falla} r={r} pide={pide} nada="No hay nadie así." /> : <>
        <p role="status">{personas(l.length)}</p>
        <ul className={css.gente}>{l.slice(0, hasta).map(g => (
          <li key={g.n}>
            <Retrato de={g} width="40" height="50" loading="lazy" />
            <p><Link href={`/administracion/personas/${g.n}`} prefetch={false}>@{g.a}</Link>{g.k ?? 'Sin cargo'}</p>
            <p>{g.rol && <b>{ROLES[g.rol]}</b>}Número {g.n}, {g.p ? PROVINCIAS[g.p][0] : 'sin provincia'}{!g.m && <span>No sale en el mapa</span>}{!g.j && <span>No ha entrado con X</span>}</p>
            <div className={css.abre} aria-hidden><Link className="boton hueco" href={`/administracion/personas/${g.n}`} prefetch={false} tabIndex={-1}>Ver ficha</Link></div>{/* lleva a lo mismo que la arroba, así que con el teclado y en el móvil sobra */}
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
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null)
  const haz = async () => { if (ocupado) return; ponOcupado(true); ponDice(null); const mal = await levanta({ n: v.n, veto: false }, `La cuenta que tenía el DNIA ${v.n} ya puede volver a entrar, con otro número.`); ponOcupado(false); if (mal) ponDice(mal) }
  return (
    <li>
      <p><b>DNIA {v.n}</b>{v.a ? <a href={`https://x.com/${v.a}`}>@{v.a}</a> : <a href={`https://x.com/i/user/${v.cuenta}`}>Ver su cuenta en X</a>}</p>
      <p>Desde el {dia.format(new Date(v.t))}<span><Quien p={v.quien} tras="por" /></span></p>
      {v.levanta && <fieldset aria-disabled={ocupado}><Retira que="Levantar el veto" retira={haz}>Sí, levantarlo</Retira></fieldset>}
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}
