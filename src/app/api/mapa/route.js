// Quién sale en el mapa y dónde. Se guarda unos segundos para que no lea la lista cada visita
import { enMapa } from '../../../lib/servidor/lista.js'

export const dynamic = 'force-dynamic'
export const GET = async () => Response.json({ gente: await enMapa() }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=30' } })
