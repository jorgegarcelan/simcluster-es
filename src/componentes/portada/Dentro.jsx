import Link from 'next/link'
import { FUERA } from '../../lib/comun/embajadas.js'
import { HasAbierto } from '../embajadas/HasAbierto.jsx'
import { PideProvincia, PideTuit } from './Formularios.jsx'
import css from './portada.module.css'

export const enFrase = ([cargo, porque]) => `${cargo}, ${porque[0].toLowerCase()}${porque.slice(1)}.`

// Lo que ve quien está en la lista. Lo que se cambia menos está en su perfil
export function Dentro({ lista, baja }) {
  const { r, ocupado } = lista, { k, j, sitio } = r
  // Quien se apuntó antes de que se pidiera la provincia no puede hacer nada más hasta que la ponga
  const pideTuit = !sitio && !k && !r.busca, faltaBuscar = !sitio && !k && r.busca
  // Un solo botón amarillo a la vez: lo que falte del DNIA, después entrar con X, jurar el cargo y, si ya está todo, contarlo
  const antes = sitio || pideTuit || faltaBuscar, sella = !antes && !j, jura = !antes && j && !r.jura

  return (
    <div className={css.dentro}>
      <h2 id="puesto" tabIndex={-1}><span>Vas de número</span> <b>{r.n}</b> <span>en la lista</span></h2>
      <p className={css.cabeza} role="status">{lista.cabeza || (k ? enFrase(k) : r.busca ? 'Falta tu cargo. Una IA externa lee tu bio y tuits públicos tuyos, y no los guardamos.' : '')}</p>
      <HasAbierto e={lista.recien} />

      {sitio && <PideProvincia lista={lista} />}
      {pideTuit && <PideTuit lista={lista} />}

      {sella && <p className={css.cabeza}><b>Te falta entrar con X.</b> Así sellas tu DNIA{r.m === false ? '' : ', firmas la Constitución'} y puedes votar y proponer ideas, desde el móvil o el ordenador.</p>}
      <fieldset className={css.acciones} disabled={ocupado}>
        {sella && <a className="boton" href="/api/x">Entrar con X</a>}
        {jura && <Link className="boton" href="/jura">Jurar el cargo</Link>}
        {faltaBuscar && !lista.buscando && <button className="boton" type="button" onClick={lista.buscaMios}>Dame un cargo</button>}
        {!sitio && <button className={antes || sella || jura ? 'boton hueco' : 'boton'} type="button" onClick={lista.cuenta}>Contarlo en X</button>}
        {!sitio && <button className="boton hueco" type="button" onClick={baja}>Guardar el DNIA</button>}
        <Link className="boton hueco" href="/perfil">Tu pasaporte</Link>
        {!antes && <Link className="boton hueco" href="/panel">Ver cómo va el país</Link>}
      </fieldset>
      <p className={css.dicho} role="status">{lista.dicho}</p>

      {r.p === FUERA && !r.e && <p className={css.vota}>Si quieres, ya puedes <Link href="/perfil#sitio">decir en qué país vives</Link>. Sales en su embajada y, si no está abierta, la abres tú.</p>}
      {antes && !j && <p className={css.vota}><a href="/api/x">Entra con X</a> para sellar tu DNIA y verlo también en el móvil.</p>}
      {!sitio && <p className={css.vota}>Las votaciones para darte un ministerio abren en 2027.{r.n !== 1 && <> Sigue a <a href="https://x.com/jgarcelan" target="_blank" rel="noopener">@jgarcelan</a> en X para saber cuándo.</>}</p>}
    </div>
  )
}
