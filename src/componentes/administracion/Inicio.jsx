import Link from 'next/link'
import { puede } from '../../lib/comun/equipo.js'
import { Hecho } from './Hecho.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const madrid = mas => new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', ...mas })
const HOY = madrid({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), DIA = madrid({ day: 'numeric', month: 'short' }), HORA = madrid({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const saluda = t => { const h = parseInt(HORA.format(t)); return h >= 6 && h < 14 ? 'Buenos días' : h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches' }
const mayuscula = t => t[0].toUpperCase() + t.slice(1)
const ULTIMAS = 8

// Lo primero que se ve. ahora: la hora del servidor, para que la página diga lo mismo antes y después de cargarse
export function Inicio({ yo, ahora }) {
  const { r, falla, pide } = useTrae('registro'), l = r?.hechos.slice(0, ULTIMAS) ?? [], cuando = t => DIA.format(t) === DIA.format(ahora) ? HORA.format(t) : DIA.format(t)
  return <>
    <h1>{saluda(ahora)}, {yo.a}</h1>
    <p className={css.fecha}>{mayuscula(HOY.format(ahora).replace(',', ''))}</p>
    <div className={css.acciones}>
      {puede(yo.rol, 'roles') && <Link className="boton" href="/administracion/equipo">Dar un rol</Link>}
      <Link className="boton hueco" href="/administracion/ideas">Revisar las ideas</Link>
      <Link className="boton hueco" href="/administracion/concursos">Revisar las candidaturas</Link>
    </div>
    <section className={`hoja ${css.papel}`} aria-labelledby="ultimo">
      <h2 id="ultimo">{puede(yo.rol, 'registro') ? 'Lo último' : 'Lo último que has hecho'}</h2>
      {!l.length && <Estado falla={falla} r={r} pide={pide} nada={puede(yo.rol, 'registro') ? 'El equipo no ha hecho nada todavía.' : 'Todavía no has retirado nada.'} />}
      {l.length > 0 && <>
        <ul className={css.hechos}>{l.map(h => <li key={h.id}><time dateTime={h.t}>{cuando(new Date(h.t))}</time><p><Hecho h={h} /></p></li>)}</ul>
        <p><Link href="/administracion/registro">Ver el registro</Link></p>
      </>}
    </section>
  </>
}
