import Link from 'next/link'
import { usePathname } from 'next/navigation'
import css from './paginas.module.css'

const PAGINAS = [['/perfil', 'Mi página'], ['/perfil/despacho', 'Mi despacho']]
// Las páginas de lo tuyo, como las pestañas de una carpeta: la abierta es de la mesa que tiene debajo. Van lo último dentro de la Cabecera, en su borde. conDibujo: si lleva uno, que en el móvil queda por encima de ellas
export function Paginas({ conDibujo }) {
  const ruta = usePathname()
  return <><div className={`${css.hueco} ${conDibujo ? css.conDibujo : ''}`} /><nav className={css.paginas} aria-label="Lo tuyo">{PAGINAS.map(([r, nombre]) => <Link key={r} href={r} aria-current={r === ruta ? 'page' : undefined}>{nombre}</Link>)}</nav></>
}
