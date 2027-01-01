import { SALTA } from '../componentes/comun/alPanel.js'
import { Barra } from '../componentes/comun/Barra.jsx'
import { Notificaciones } from '../componentes/comun/Notificaciones.jsx'
import { Pie } from '../componentes/comun/Pie.jsx'
import { Visitas } from '../componentes/comun/Visitas.jsx'
import { letras } from '../componentes/diseno/letras.js'
import { Tela } from '../componentes/diseno/Tela.jsx'
import { WEB } from '../lib/comun/web.js'
import '../componentes/diseno/variables.css'
import '../componentes/diseno/base.css'

export const metadata = {
  metadataBase: new URL(WEB),
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
}
export const viewport = { themeColor: '#03160f' } // --noche, que es lo que hay detrás de la barra

// Las visitas se cuentan solo en la web publicada: en local no sale nada a internet, y las vistas previas no son visitas
export default function Raiz({ children }) {
  return <html lang="es" className={letras}><body><script dangerouslySetInnerHTML={{ __html: SALTA }} /><Barra />{children}<Notificaciones /><Pie /><Tela />{process.env.VERCEL_ENV === 'production' && <Visitas />}</body></html>
}
