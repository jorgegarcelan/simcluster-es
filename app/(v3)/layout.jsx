import { letras } from '../../componentes/letras.js'
import '../../versiones/v3/estilos.css'

export const metadata = { icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } }, robots: { index: false } }
export default function Raiz({ children }) {
  return <html lang="es" className={letras}><body>{children}</body></html>
}
