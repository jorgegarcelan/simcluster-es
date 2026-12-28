import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PideProvincia, PideTuit } from './Formularios.jsx'
import css from './portada.module.css'

export const enFrase = ([cargo, porque]) => `${cargo}, ${porque[0].toLowerCase()}${porque.slice(1)}.`

// Lo que ve quien está en la lista. Lo que se cambia menos está en su perfil
export function Dentro({ lista, baja }) {
  const { r, ocupado } = lista, { k, j, sitio } = r
  // Quien se apuntó antes de que se pidiera la provincia no puede hacer nada más hasta que la ponga
  const pideTuit = !sitio && !k && !r.busca, faltaBuscar = !sitio && !k && r.busca
  // Un solo botón amarillo a la vez
  const antes = sitio || pideTuit || faltaBuscar
  // Quien dibuja la moneda sin haber entrado vuelve de X aquí, y su diseño sigue guardado en la pestaña
  const [aMedias, ponAMedias] = useState(false); useEffect(() => { try { ponAMedias(!!sessionStorage['diseno-texto']) } catch { /* sin guardar */ } }, [])

  return (
    <div className={css.dentro}>
      <h2 id="puesto" tabIndex={-1}><span>Vas de número</span> <b>{r.n}</b> <span>en la lista</span></h2>
      <p className={css.cabeza} role="status">{lista.cabeza || (k ? enFrase(k) : r.busca ? 'Falta tu cargo. Una IA externa lee tu bio y tuits públicos tuyos, y no los guardamos.' : '')}</p>

      {sitio && <PideProvincia lista={lista} />}
      {pideTuit && <PideTuit lista={lista} />}

      <fieldset className={css.acciones} disabled={ocupado}>
        {faltaBuscar && !lista.buscando && <button className="boton" type="button" onClick={lista.buscaMios}>Dame un cargo</button>}
        {!sitio && <button className={antes ? 'boton hueco' : 'boton'} type="button" onClick={lista.cuenta}>Contarlo en X</button>}
        {!sitio && <button className="boton hueco" type="button" onClick={baja}>Guardar el DNIA</button>}
        <Link className="boton hueco" href="/perfil">Tu pasaporte</Link>
      </fieldset>
      <p className={css.dicho} role="status">{lista.dicho}</p>

      {j && !sitio && aMedias && <p className={css.vota}>Tu diseño de la moneda sigue a medias. <Link href="/concursos/diseno">Seguir con él</Link></p>}
      {!j && <p className={css.vota}><a href="/api/x">Entra con X</a> para sellar tu DNIA y verlo también en el móvil.</p>}
      {!sitio && <p className={css.vota}>Las votaciones para darte un ministerio abren en 2027.{r.n !== 1 && <> Sigue a <a href="https://x.com/jgarcelan" target="_blank" rel="noopener">@jgarcelan</a> en X para saber cuándo.</>}</p>}
    </div>
  )
}
