import { letras } from '../../componentes/diseno/letras.js'
import { Barra } from '../../componentes/espera/Barra.jsx'
import { Pie } from '../../componentes/espera/Pie.jsx'
import { WEB } from '../../lib/espera/web.js'
import '../../componentes/diseno/variables.css'
import '../../componentes/diseno/base.css'

export const metadata = {
  metadataBase: new URL(WEB),
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
}
export const viewport = { themeColor: '#0b5a3c' } // --verde, como la barra. En la portada, --papel

export default function Raiz({ children }) {
  return <html lang="es" className={letras}><body><Barra />{children}<Pie /></body></html>
}
