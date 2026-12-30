import Link from 'next/link'
import { cierra } from '../../lib/comun/concursos.js'
import { puede } from '../../lib/comun/equipo.js'
import { Actividad } from './Actividad.jsx'
import { Resumen } from './EstadoWeb.jsx'
import { cuandoFue, Hechos, hora } from './Hecho.jsx'
import { PorHacer } from './PorHacer.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const HOY = new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const saluda = t => { const h = parseInt(hora(t)); return h >= 6 && h < 14 ? 'Buenos días' : h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches' }
const mayuscula = t => t[0].toUpperCase() + t.slice(1)
const TARJETAS = [['altas', 'Personas', 'personas'], ['ideas', 'Ideas', 'ideas'], ['candidaturas', 'Candidaturas', 'concursos'], ['votos', 'Votos', 'concursos']]

// Hasta dónde llega la gente. [cuál, qué ha hecho una, qué han hecho varias, el filtro de Personas con quienes faltan]. De quién participa no hay lista, porque ahí van los votos
const PASOS = [['sitio', 'ha puesto su provincia', 'han puesto su provincia', 'sinsitio'], ['cargo', 'tiene cargo', 'tienen cargo', 'sincargo'], ['x', 'ha entrado con X', 'han entrado con X', 'sinx'], ['participa', 'ha participado', 'han participado']]
const Camino = ({ van }) => (
  <section className={`hoja ${css.papel}`} aria-labelledby="camino">
    <h2 id="camino">Hasta dónde llega la gente</h2>
    <ul className={css.topes}>{PASOS.map(([que, una, varias, filtro]) => { const n = van[que], faltan = van.hay - n, dice = faltan === 1 ? 'Falta 1' : `Faltan ${faltan}`; return (
      <li key={que}><span>{n} {n === 1 ? una : varias}</span><span aria-hidden="true"><i style={{ width: `${n / van.hay * 100}%` }} /></span>{!faltan ? <b>Todas</b> : filtro ? <b><Link href={`/administracion/personas?quienes=${filtro}`}>{dice}<span className="oculto"> por hacerlo</span></Link></b> : <b>{dice}</b>}</li>
    ) })}</ul>
    <p>Participar es haber propuesto, firmado, votado o presentado algo.</p>
  </section>
)

// Lo primero que se ve: qué hay por hacer, y después cómo va todo. ahora: la hora del servidor, para que la página diga lo mismo antes y después de cargarse
export function Inicio({ yo, ahora, espera, nuevo }) {
  const { r, falla, pide } = useTrae('inicio'), lleva = puede(yo.rol, 'estado'), estado = useTrae(lleva && 'estado'), fuera = useTrae(lleva && 'estado?servicios')
  const nuevas = que => { const n = r?.cifras[que].dias.slice(-7).reduce((s, x) => s + x, 0); return n ? `${n} más en 7 días` : n === 0 && 'Nada nuevo en 7 días' }
  return <>
    <h1>{saluda(ahora)}, {yo.a}</h1>
    <p className={css.fecha}>{mayuscula(HOY.format(ahora).replace(',', ''))}</p>
    {r?.parados && <section className={`hoja ${css.papel}`} aria-label="Aviso"><p><b>Los cambios están parados en toda la web.</b> Se puede mirar todo, pero nadie puede entrar con X ni cambiar nada, tampoco el equipo.</p>{lleva && <p><Link href="/administracion/estado">Ir a Estado</Link></p>}</section>}
    <PorHacer espera={espera} nuevo={nuevo} estado={estado} fuera={fuera} lleva={lleva} />
    {!falla && <ul className={css.cifras}>{TARJETAS.map(([que, nombre, ruta]) => (
      <li key={que} className="hoja"><Link href={`/administracion/${ruta}`}>{nombre}</Link><b>{r?.cifras[que].total}</b><span>{que === 'votos' && r?.vota ? `Se cierra el ${cierra({ hasta: r.vota })}` : nuevas(que)}</span></li>
    ))}</ul>}
    <div className={css.dos}>
      <div>
        <section className={`hoja ${css.papel}`} aria-labelledby="actividad">{r && !falla ? <Actividad dias={r.dias} cifras={r.cifras} /> : <><h2 id="actividad">Actividad</h2><Estado falla={falla} r={r} pide={pide} /></>}</section>
        {r && !falla && <Camino van={r.camino} />}
      </div>
      {!falla && <div>
        <section className={`hoja ${css.papel}`} aria-labelledby="ultimo">
          <h2 id="ultimo">Lo último</h2>
          {r?.ultimo.length ? <Hechos l={r.ultimo} cuando={cuandoFue(ahora)} /> : <Estado r={r} nada="Todavía no ha pasado nada." />}
          {r?.ultimo.length > 0 && puede(yo.rol, 'registro') && <p><Link href="/administracion/registro">Ver el registro del equipo</Link></p>}
        </section>
        {lleva && <Resumen ahora={ahora} estado={estado} fuera={fuera} />}
      </div>}
    </div>
  </>
}
