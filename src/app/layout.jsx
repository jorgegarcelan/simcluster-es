import { Barra } from '../componentes/comun/Barra.jsx'
import { Pie } from '../componentes/comun/Pie.jsx'
import { letras } from '../componentes/diseno/letras.js'
import { WEB } from '../lib/comun/web.js'
import '../componentes/diseno/variables.css'
import '../componentes/diseno/base.css'

export const metadata = {
  metadataBase: new URL(WEB),
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
}
export const viewport = { themeColor: '#07402b' } // --verde-oscuro, como la barra

export default function Raiz({ children }) {
  return <html lang="es" className={letras}><body><Barra />{children}<Pie /></body></html>
}
