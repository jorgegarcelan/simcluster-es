import { letras } from '../../componentes/letras.js'
import { Barra } from '../../versiones/v1/Barra.jsx'
import '../../versiones/v1/estilos.css'

export const metadata = { icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } }, robots: { index: false } }
export default function Raiz({ children }) {
  return <html lang="es" className={letras}><body><Barra />{children}</body></html>
}
