// La copia de seguridad de cada noche. La pide Vercel a la hora que dice vercel.json, con la clave CRON_SECRET. Sin ella no contesta a nadie
import { guarda } from '../../../lib/servidor/copia.js'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const di = (c, o) => Response.json(o, { status: c, headers: { 'cache-control': 'no-store' } })
export async function GET(pet) {
  const clave = process.env.CRON_SECRET; if (!clave || pet.headers.get('authorization') !== `Bearer ${clave}`) return di(401, { error: 'clave' })
  try { const r = await guarda(); console.log(`Copia guardada en ${r.nombre}, con ${r.personas} personas.`); return di(200, r) } catch (e) { console.error('No se ha hecho la copia:', e); return di(500, { error: 'copia' }) }
}
