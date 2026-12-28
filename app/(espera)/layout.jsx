import { Barra } from '../../componentes/espera/Barra.jsx'
import { letras } from '../../componentes/letras.js'
import { WEB } from '../../lib/espera/web.js'
import './estilos.css'

export const metadata = {
  metadataBase: new URL(WEB),
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
}
export const viewport = { themeColor: '#0b5a3c' }

export default function Raiz({ children }) {
  return <html lang="es" className={letras}><body><Barra />{children}</body></html>
}
