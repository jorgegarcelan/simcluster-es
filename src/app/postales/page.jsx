// /postales: se elige a quién y qué decirle, y le llega al buzón. Con ?a=, ya viene escrita la arroba
import { Escribir } from '../../componentes/postales/Escribir.jsx'
import { arroba } from '../../lib/comun/arroba.js'
import { cabeza } from '../../lib/servidor/cabeza.js'
import { enOrden } from '../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
export const metadata = cabeza({
  ruta: '/postales',
  titulo: 'Postales · República del Simcluster',
  dice: 'Manda una postal desde tu provincia a otra persona de la República del Simcluster. Le llega a su buzón.',
  enX: 'Manda una postal desde tu provincia',
  diceEnX: 'Eliges a quién y qué decirle, y le llega a su buzón.',
  imagen: { url: '/postales/muestra.png', alt: 'Una postal con recuerdos de 404 Teruel, por delante y por detrás' },
})

export default async function PaginaDeLasPostales({ searchParams }) {
  const { a } = await searchParams
  return <Escribir gente={(await enOrden()).map(({ a, j, p, e, ver }) => ({ a, j, p, e, ver }))} a={arroba(a) ?? ''} />
}
