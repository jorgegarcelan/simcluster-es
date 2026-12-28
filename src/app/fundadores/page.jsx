import { Fundadores } from '../../componentes/fundadores/Fundadores.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/fundadores',
  titulo: 'Fundadores de la República del Simcluster',
  dice: 'Quién ha hecho el país, en el orden en que llegó, y cómo entrar en el álbum.',
})

export default function PaginaDeFundadores() { return <Fundadores /> }
