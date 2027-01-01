import Link from 'next/link'
import { Perdido } from '../componentes/comun/Perdido.jsx'
import { Relieve } from '../componentes/mapa/Relieve.jsx'
import { rutaDe } from '../lib/comun/provincias.js'

export const metadata = { title: 'Esta página no existe · República del Simcluster' }

const TERUEL = '44'

export default function NoEsta() {
  return (
    <Perdido titulo={<>Esto es <span>404&nbsp;Teruel</span></>} dibujo={<Relieve p={TERUEL} />}>
      <p>Y existe. Lo que no existe es la página que buscas: el enlace está mal copiado, o lleva a algo que ya no está.</p>
      <p><Link className="boton" href="/">Ir a la portada</Link> <Link className="boton hueco" href={rutaDe(TERUEL)}>Visitar 404 Teruel</Link></p>
    </Perdido>
  )
}
