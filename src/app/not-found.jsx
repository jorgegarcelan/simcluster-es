import Link from 'next/link'
import { Perdido } from '../componentes/comun/Perdido.jsx'

export const metadata = { title: 'Esta página no existe · República del Simcluster' }

export default function NoEsta() {
  return <Perdido titulo="Esta página no existe"><p>El enlace está mal copiado, o lleva a algo que ya no está.</p><Link className="boton" href="/">Ir a la portada</Link></Perdido>
}
