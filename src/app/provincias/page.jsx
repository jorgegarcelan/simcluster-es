import { Provincias } from '../../componentes/provincias/Provincias.jsx'
import { cuantos } from '../../lib/comun/provincia.js'
import { cabeza } from '../../lib/servidor/cabeza.js'
import { enOrden, estrenos } from '../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
export const metadata = cabeza({
  ruta: '/provincias',
  titulo: 'Provincias · República del Simcluster',
  dice: 'Las 52 provincias de la República del Simcluster, por cuánta gente vive en cada una, y las que están por estrenar.',
  enX: 'Las 52 provincias de la República del Simcluster',
  diceEnX: 'Cuánta gente vive en cada una y cuáles están por estrenar.',
})

export default async function PaginaDeLasProvincias() { const [gente, l] = await Promise.all([enOrden(), estrenos()]); return <Provincias hay={cuantos(gente)} estrenadas={l.map(e => e.p)} /> }
