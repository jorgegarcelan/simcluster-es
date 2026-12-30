// /citaciones/arroba: el papel que recibe quien ha sido citado. No está guardado en ningún sitio: sale de la dirección, y solo se mira si esa persona ya está en el mapa
import { notFound } from 'next/navigation'
import { Citacion } from '../../../componentes/citaciones/Citacion.jsx'
import { arroba } from '../../../lib/comun/arroba.js'
import { comoEsta, imagenDeCita, motivo, MOTIVOS, rutaDeCita } from '../../../lib/comun/citaciones.js'
import { cabeza } from '../../../lib/servidor/cabeza.js'
import { enOrden } from '../../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
const lee = async ({ params, searchParams }) => { const { a } = await params, { por } = await searchParams; return { a: arroba(a) === a ? a : null, por: motivo(por) } }

export async function generateMetadata(que) {
  const { a, por } = await lee(que); if (!a) return {}
  const titulo = `Se cita a @${a}`, porque = `Motivo: ${MOTIVOS[por]}.`
  return { ...cabeza({ ruta: rutaDeCita(a, por), titulo: `${titulo} · República del Simcluster`, dice: `${porque} Comparece quien entra con X.`, enX: `${titulo} en el Registro Civil`, imagen: { url: imagenDeCita(a, por), alt: `Citación del Registro Civil para @${a}. ${porque}` } }), robots: { index: false } } // lleva el nombre de alguien que no ha pedido salir en Google
}

export default async function PaginaDeUnaCitacion(que) {
  const { a, por } = await lee(que); if (!a) notFound()
  return <Citacion key={a} a={a} por={por} {...comoEsta(a, await enOrden())} />
}
