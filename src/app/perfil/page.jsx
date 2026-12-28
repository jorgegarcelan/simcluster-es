import { Perfil } from '../../componentes/perfil/Perfil.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = { ...cabeza({ ruta: '/perfil', titulo: 'Tu pasaporte del Simcluster', dice: 'Tu DNIA, tu cargo y todo lo que has hecho en el país.' }), robots: { index: false } }

export default function PaginaDePerfil() { return <Perfil /> }
