import { letras } from '../../componentes/letras.js'
import { antiguas } from '../../versiones/v4/letras.js'
import { Barra } from '../../versiones/v5/Barra.jsx'
import '../../versiones/v5/estilos.css'

export const metadata = { icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } }, robots: { index: false } }
export default function Raiz({ children }) {
  return <html lang="es" className={`${letras} ${antiguas}`}><body><Barra />{children}</body></html>
}
