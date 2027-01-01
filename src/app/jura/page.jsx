import { Jura } from '../../componentes/jura/Jura.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/jura',
  titulo: 'Toma de posesión',
  dice: 'En la República del Simcluster todo el mundo tiene un cargo. El tuyo sale de tus tuits, y antes de ejercerlo se jura.',
})

export default function PaginaDeJura() { return <Jura /> }
