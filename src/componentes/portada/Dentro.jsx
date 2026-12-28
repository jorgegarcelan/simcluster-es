import Link from 'next/link'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { Provincias } from './Provincias.jsx'
import { NOTAS } from './useLista.jsx'
import css from './portada.module.css'

export const enFrase = ([cargo, porque]) => `${cargo}, ${porque[0].toLowerCase()}${porque.slice(1)}.`
const alMandar = (campo, f) => e => { e.preventDefault(); f(new FormData(e.currentTarget).get(campo)) }
const Aviso = ({ id, de, nota }) => <p id={id} role="status" className={de?.mal ? 'mal' : ''}>{de?.texto ?? nota}</p>

// Lo que ve quien está en la lista
export function Dentro({ lista, baja }) {
  const { r, ocupado, avisos, abierto } = lista, { k, j, sitio, p } = r
  // Quien se apuntó antes de que se pidiera la provincia no puede hacer nada más hasta que la ponga
  const pideSitio = sitio || abierto === 'sitio', pideTuit = !sitio && (abierto === 'cargo' || (!k && !r.busca)), faltaBuscar = !sitio && !k && r.busca
  // Un solo botón amarillo a la vez
  const antes = pideSitio || pideTuit || faltaBuscar

  return (
    <div className={css.dentro}>
      <h2 id="puesto" tabIndex={-1}>Vas de número {r.n} en la lista</h2>
      <p className={css.cabeza} role="status">{lista.cabeza || (k ? enFrase(k) : r.busca ? 'Falta tu cargo. Una IA de OpenAI lee tu bio y tuits públicos tuyos, y no los guardamos.' : '')}</p>

      {pideSitio && <form noValidate onSubmit={alMandar('provincia', lista.situa)}>
        <label htmlFor="donde">¿En qué provincia vives? Sale en tu DNIA y en el mapa</label>
        <Provincias id="donde" defaultValue={p ?? ''} aria-describedby="falta" onInput={e => lista.escribe({ provincia: e.target.value })} />
        <button className="boton" disabled={ocupado}>Seguir</button>
        <Aviso id="falta" de={avisos.sitio} />
      </form>}

      {pideTuit && <form noValidate onSubmit={alMandar('tuit', lista.leeTuit)}>
        <label htmlFor="tuit">Pega el enlace de un tuit tuyo y te sale el cargo</label>
        <input id="tuit" name="tuit" type="url" placeholder="https://x.com/" autoComplete="off" required aria-describedby="lee" />
        <button className="boton" disabled={ocupado}>Dame un cargo</button>
        <Aviso id="lee" de={avisos.cargo} nota={NOTAS.cargo} />
      </form>}

      <fieldset className={css.acciones} disabled={ocupado}>
        {faltaBuscar && !lista.buscando && <button className="boton" type="button" onClick={lista.buscaMios}>Dame un cargo</button>}
        {!sitio && <button className={antes ? 'enlace' : 'boton'} type="button" onClick={lista.cuenta}>Contarlo en X</button>}
        {!sitio && k && r.otro && <button id="otro" className="enlace" type="button" onClick={lista.otroCargo}>Otro cargo</button>}
        {!sitio && k && r.quedan > 0 && abierto !== 'cargo' && <button className="enlace" type="button" onClick={() => lista.abre('cargo')}>Pegar otro tuit</button>}
        {!sitio && <button className="enlace" type="button" onClick={baja}>Guardar el DNIA</button>}
        {abierto !== 'quita' && <button id="quitarme" className="enlace" type="button" onClick={() => lista.abre('quita')}>Quitarme de la lista</button>}
      </fieldset>
      {/* No sale donde estaba el botón: con dos clics seguidos se borraría sin querer */}
      {abierto === 'quita' && <fieldset className={css.acciones} disabled={ocupado} aria-labelledby="seguro">
        <p id="seguro" tabIndex={-1}><b>¿Seguro que quieres quitarte?</b> Se borran tu número, tu cargo, tu foto, tus ideas, tus firmas, tus candidaturas y tus votos. No se puede deshacer.</p>
        <button className="enlace" type="button" onClick={lista.quita}>Sí, quitarme</button>
        <button className="enlace" type="button" onClick={() => lista.abre('')}>No, me quedo</button>
      </fieldset>}
      <p className={css.dicho} role="status">{lista.dicho}</p>

      {!j && <p className={css.vota}><a href="/api/x">Entra con X</a> para sellar tu DNIA y verlo también en el móvil.</p>}

      {!sitio && p && <fieldset className={css.enmapa} disabled={ocupado}>
        <span>{r.m ? `Sales en el mapa, en ${PROVINCIAS[p]?.[1]}.` : 'No sales en el mapa.'}</span>{' '}
        <Link href={`/mapa?p=${p}`}>Ver el mapa</Link>{' '}
        <button className="enlace" type="button" onClick={() => lista.abre('sitio')}>Cambiar provincia</button>{' '}
        <button className="enlace" type="button" onClick={() => lista.muestra(!r.m)}>{r.m ? 'Quitarme del mapa' : 'Salir en el mapa'}</button>
      </fieldset>}

      {!sitio && <p className={css.vota}>Las votaciones para darte un ministerio abren en 2027.{r.n !== 1 && <> Sigue a <a href="https://x.com/jgarcelan" target="_blank" rel="noopener">@jgarcelan</a> en X para saber cuándo.</>}</p>}
    </div>
  )
}
