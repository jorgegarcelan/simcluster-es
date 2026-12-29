import Link from 'next/link'
import { cierra, CONCURSOS } from '../../lib/comun/concursos.js'
import { puede } from '../../lib/comun/equipo.js'
import { Actividad } from './Actividad.jsx'
import { Resumen } from './EstadoWeb.jsx'
import { cuandoFue, Hechos, hora } from './Hecho.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const HOY = new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const saluda = t => { const h = parseInt(hora(t)); return h >= 6 && h < 14 ? 'Buenos días' : h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches' }
const mayuscula = t => t[0].toUpperCase() + t.slice(1)
const TARJETAS = [['altas', 'Personas', 'personas'], ['ideas', 'Ideas', 'ideas'], ['candidaturas', 'Candidaturas', 'concursos'], ['votos', 'Votos', 'concursos']]

// Lo primero que se ve. ahora: la hora del servidor, para que la página diga lo mismo antes y después de cargarse
export function Inicio({ yo, ahora }) {
  const { r, falla, pide } = useTrae('inicio'), abierto = CONCURSOS.find(c => new Date(c.hasta) > ahora)
  const nuevas = que => { const n = r?.cifras[que].dias.slice(-7).reduce((s, x) => s + x, 0); return n ? `${n} más en 7 días` : n === 0 && 'Nada nuevo en 7 días' }
  return <>
    <h1>{saluda(ahora)}, {yo.a}</h1>
    <p className={css.fecha}>{mayuscula(HOY.format(ahora).replace(',', ''))}</p>
    {r?.parados && <section className={`hoja ${css.papel}`} aria-label="Aviso"><p><b>Los cambios están parados en toda la web.</b> Se puede mirar todo, pero nadie puede entrar con X ni cambiar nada, tampoco el equipo.</p>{puede(yo.rol, 'estado') && <p><Link href="/administracion/estado">Ir a Estado</Link></p>}</section>}
    {!falla && <ul className={css.cifras}>{TARJETAS.map(([que, nombre, ruta]) => (
      <li key={que} className="hoja"><Link href={`/administracion/${ruta}`}>{nombre}</Link><b>{r?.cifras[que].total}</b><span>{que === 'votos' && abierto ? `Se cierra el ${cierra(abierto)}` : nuevas(que)}</span></li>
    ))}</ul>}
    <div className={css.acciones}>
      <Link className="boton" href="/administracion/personas">Buscar a alguien</Link>
      <Link className="boton hueco" href="/administracion/ideas">Ver lo último que han propuesto</Link>
      {puede(yo.rol, 'roles') && <Link className="boton hueco" href="/administracion/equipo">Dar un rol</Link>}
      {puede(yo.rol, 'estado') && <Link className="boton hueco" href="/administracion/estado">Hacer una copia</Link>}
    </div>
    <div className={css.dos}>
      <div>
        <section className={`hoja ${css.papel}`} aria-labelledby="actividad">{r && !falla ? <Actividad dias={r.dias} cifras={r.cifras} /> : <><h2 id="actividad">Actividad</h2><Estado falla={falla} r={r} pide={pide} /></>}</section>
        {puede(yo.rol, 'estado') && <Resumen ahora={ahora} />}
      </div>
      {!falla && <section className={`hoja ${css.papel}`} aria-labelledby="ultimo">
        <h2 id="ultimo">Lo último</h2>
        {r?.ultimo.length ? <Hechos l={r.ultimo} cuando={cuandoFue(ahora)} /> : <Estado r={r} nada="Todavía no ha pasado nada." />}
        {r?.ultimo.length > 0 && puede(yo.rol, 'registro') && <p><Link href="/administracion/registro">Ver el registro del equipo</Link></p>}
      </section>}
    </div>
  </>
}
