// /citaciones: se escribe una arroba y sale su papel. Con ?a=, ya viene escrita
import { Citar } from '../../componentes/citaciones/Citar.jsx'
import { arroba } from '../../lib/comun/arroba.js'
import { cabeza } from '../../lib/servidor/cabeza.js'
import { enOrden } from '../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
export const metadata = cabeza({
  ruta: '/citaciones',
  titulo: 'Citaciones · República del Simcluster',
  dice: 'Cita a alguien en el Registro Civil de la República del Simcluster, con el motivo que elijas, para que saque su DNIA.',
  enX: 'Cita a quien falta en la República del Simcluster',
  diceEnX: 'Escribes su arroba, eliges el motivo y le mandas la carta.',
  imagen: { url: '/citaciones/sobre.png', alt: 'Una citación del Registro Civil saliendo de su sobre, para quien falte' },
})

export default async function PaginaDeLasCitaciones({ searchParams }) {
  const { a } = await searchParams
  return <Citar gente={(await enOrden()).map(({ a, j, ver }) => ({ a, j, ver }))} de={arroba(a) ?? ''} />
}
