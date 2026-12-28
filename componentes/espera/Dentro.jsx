import { Provincias } from './Provincias.jsx'
import { NOTAS } from './useLista.jsx'
import css from './portada.module.css'

export const enFrase = ([cargo, porque]) => `${cargo}, ${porque[0].toLowerCase()}${porque.slice(1)}.`
const alMandar = (campo, f) => e => { e.preventDefault(); f(new FormData(e.currentTarget).get(campo)) }
const Aviso = ({ id, de, nota }) => <p id={id} role="status" className={de?.mal ? 'mal' : ''}>{de?.texto ?? nota}</p>

// Lo que ve quien está en la lista. Lo que se cambia menos está en Ficha.jsx
export function Dentro({ lista, baja }) {
  const { r, ocupado, avisos, abierto } = lista, { k, j, sitio, p } = r
  // Quien se apuntó antes de que se pidiera la provincia no puede hacer nada más hasta que la ponga
  const pideSitio = sitio || abierto === 'sitio', pideTuit = !sitio && (abierto === 'cargo' || (!k && !r.busca)), faltaBuscar = !sitio && !k && r.busca
  // Un solo botón amarillo a la vez
  const antes = pideSitio || pideTuit || faltaBuscar

  return (
    <div className={css.dentro}>
      <h2 id="puesto" tabIndex={-1}><span>Vas de número</span> <b>{r.n}</b> <span>en la lista</span></h2>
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
        {!sitio && <button className={antes ? 'boton hueco' : 'boton'} type="button" onClick={lista.cuenta}>Contarlo en X</button>}
        {!sitio && <button className="boton hueco" type="button" onClick={baja}>Guardar el DNIA</button>}
      </fieldset>
      <p className={css.dicho} role="status">{lista.dicho}</p>

      {!j && <p className={css.vota}><a href="/api/x">Entra con X</a> para sellar tu DNIA y verlo también en el móvil.</p>}
      {!sitio && <p className={css.vota}>Las votaciones para darte un ministerio abren en 2027.{r.n !== 1 && <> Sigue a <a href="https://x.com/jgarcelan" target="_blank" rel="noopener">@jgarcelan</a> en X para saber cuándo.</>}</p>}
    </div>
  )
}
