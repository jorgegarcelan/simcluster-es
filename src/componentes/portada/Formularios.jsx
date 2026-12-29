import { Domicilio } from './Provincias.jsx'
import { NOTAS } from './useLista.jsx'

const alMandar = (campo, f) => e => { e.preventDefault(); f(new FormData(e.currentTarget).get(campo)) }
const Aviso = ({ id, de, nota }) => <p id={id} role="status" className={de?.mal ? 'mal' : ''}>{de?.texto ?? nota}</p>

// Los dos formularios de tu DNIA. Salen en la portada cuando hacen falta, y en el perfil cuando se abren
export function PideProvincia({ lista }) {
  return (
    <form noValidate onSubmit={e => { e.preventDefault(); lista.situa(Object.fromEntries(new FormData(e.currentTarget))) }}>
      <Domicilio id="donde" p={lista.r.p} e={lista.r.e} aria-describedby="falta" elige={lista.escribe} provincia="¿En qué provincia vives? Sale en tu DNIA y en el mapa" pais="¿En qué país vives? Es opcional. Sale en los mismos sitios, y tú, en la página de su embajada" />
      <button className="boton" disabled={lista.ocupado}>Seguir</button>
      <Aviso id="falta" de={lista.avisos.sitio} />
    </form>
  )
}
export function PideTuit({ lista }) {
  return (
    <form noValidate onSubmit={alMandar('tuit', lista.leeTuit)}>
      <label htmlFor="tuit">Pega el enlace de un tuit tuyo y te sale el cargo</label>
      <input id="tuit" name="tuit" type="url" placeholder="https://x.com/" autoComplete="off" required aria-describedby="lee" />
      <button className="boton" disabled={lista.ocupado}>Dame un cargo</button>
      <Aviso id="lee" de={lista.avisos.cargo} nota={NOTAS.cargo} />
    </form>
  )
}
