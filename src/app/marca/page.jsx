import { Marca } from '../../componentes/marca/Marca.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/marca',
  titulo: 'La marca de la República del Simcluster',
  dice: 'La bandera, los colores, los papeles y Buril, la letra del país: cómo se ha dibujado, sus siete cortes y lo que se puede bajar.',
})

export default function PaginaDeMarca() { return <Marca /> }
