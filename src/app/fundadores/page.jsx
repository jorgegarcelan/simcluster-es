import { Fundadores } from '../../componentes/fundadores/Fundadores.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({
  ruta: '/fundadores',
  titulo: 'Fundadores de la República del Simcluster',
  dice: 'Quién ha hecho el país, en el orden en que llegó, y cómo entrar en el álbum.',
  imagen: { url: '/fundadores/album.png', alt: 'Quien ha hecho el país sale en un sello. Quedan huecos en el álbum.' },
})

export default function PaginaDeFundadores() { return <Fundadores /> }
