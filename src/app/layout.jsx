import { SALTA } from '../componentes/comun/alPanel.js'
import { Barra } from '../componentes/comun/Barra.jsx'
import { Pie } from '../componentes/comun/Pie.jsx'
import { Escena } from '../componentes/comun/Escena.jsx'
import { Visitas } from '../componentes/comun/Visitas.jsx'
import { letras } from '../componentes/diseno/letras.js'
import { Signos } from '../componentes/diseno/Signos.jsx'
import { WEB } from '../lib/comun/web.js'
import '../componentes/diseno/variables.css'
import '../componentes/diseno/base.css'

export const metadata = {
  metadataBase: new URL(WEB),
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
}
export const viewport = { themeColor: '#0b5a3c' } // --verde, como la mesa, que es lo que hay detrás de la barra

// Las visitas se cuentan solo en la web publicada: en local no sale nada a internet, y las vistas previas no son visitas
export default function Raiz({ children }) {
  return <html lang="es" className={letras} suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: SALTA }} /><script dangerouslySetInnerHTML={{ __html: "{const a=new URLSearchParams(location.search).get('aire');if(a)sessionStorage.aire=a;document.documentElement.dataset.aire=sessionStorage.aire??'barra'}" }} /><Escena /><Barra />{children}<Pie /><Signos />{process.env.VERCEL_ENV === 'production' && <Visitas />}</body></html>
}
