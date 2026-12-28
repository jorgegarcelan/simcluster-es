import { Fundadores } from '../../../componentes/espera/Fundadores.jsx'
import { cabeza } from '../../../lib/espera/cabeza.js'

export const metadata = cabeza({
  ruta: '/fundadores',
  titulo: 'Fundadores de la República del Simcluster',
  dice: 'Quién ha hecho el país, en el orden en que llegó, y cómo entrar en el álbum.',
})

export default function PaginaDeFundadores() { return <Fundadores /> }
