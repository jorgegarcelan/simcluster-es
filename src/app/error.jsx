'use client'
import { Perdido } from '../componentes/comun/Perdido.jsx'

// Si una página se rompe, sale esto en su sitio, con la barra y el pie
export default function Rota({ retry }) {
  return <Perdido titulo="Esta página se ha roto"><p>Prueba otra vez. Si sigue igual, <a href="https://github.com/jorgegarcelan/simcluster-es/issues/new?template=fallo.yml">cuéntanos qué estabas haciendo</a>.</p><button className="boton" type="button" onClick={() => retry()}>Probar otra vez</button></Perdido>
}
