import { Despacho } from '../../../componentes/perfil/Despacho.jsx'
import { cabeza } from '../../../lib/servidor/cabeza.js'

export const metadata = { ...cabeza({ ruta: '/perfil/despacho', titulo: 'Mi despacho', dice: 'Tu cargo, el acta de tu toma de posesión y lo que puedes hacer con él.' }), robots: { index: false } }

export default function PaginaDeDespacho() { return <Despacho /> }
