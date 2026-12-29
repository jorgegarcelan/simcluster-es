// Cómo está la web, para quien la lleva: si los cambios están parados, las copias, los topes del día y si responden los servicios de fuera. De ellos no se dice ni qué clave hay, ni qué plan, ni cuánto se paga
import { puede } from '../comun/equipo.js'
import * as base from './base.js'
import { copias, esDeNoche, guardaAMano } from './copia.js'
import { rolDe, toca, topesDeHoy } from './lista.js'
import { apunta } from './registro.js'
import * as X from './x.js'

// Si están parados, y desde cuándo. Si se han parado con npm run base no queda apuntado, y no se sabe
const paro = () => base.lee(async sql => {
  const [e] = await sql`select abierta, que, cuando from republica.estado left join (select que, cuando from republica.registro where que in ('para-cambios', 'reanuda-cambios') order by cuando desc, id desc limit 1) r on true`
  return e.abierta ? null : { ...(e.que === 'para-cambios' && { t: new Date(e.cuando).toISOString() }) }
})
// falta: si la de anoche no se ha hecho. Entre dos pasa un día, y se le da un margen porque Vercel no la pide siempre a la misma hora
const FALTA = 26 * 36e5
async function lasCopias() {
  const l = await copias(), ultima = l.at(-1), noche = l.findLast(c => esDeNoche(c.pathname))
  return { cuantas: l.length, ...(ultima && { t: ultima.uploadedAt.toISOString(), mano: ultima !== noche }), falta: !noche || Date.now() - noche.uploadedAt > FALTA }
}
export async function estado() {
  const [parados, topes, hechas] = await Promise.all([paro(), topesDeHoy(), lasCopias().catch(e => { console.error('No se sabe qué copias hay:', e.message); return null })])
  return { parados, topes, copias: hechas }
}

// Si responden, sin gastar en ninguno. Van aparte porque pueden tardar. bien, mal, sinClave o clave, si no acepta la que hay
const ia = async () => { const { status } = await fetch('https://api.openai.com/v1/models', { headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, signal: AbortSignal.timeout(5000) }); return status === 401 ? 'clave' : status < 500 ? 'bien' : 'mal' }
const SERVICIOS = { base: () => base.lee(sql => sql`select 1`).then(() => 'bien'), almacen: () => copias().then(() => 'bien'), x: async () => !X.hayClaves() ? 'sinClave' : await X.responde() ? 'bien' : 'mal', ia: async () => process.env.OPENAI_API_KEY ? ia() : 'sinClave' }
export const servicios = async () => ({ servicios: await Promise.all(Object.entries(SERVICIOS).map(async ([id, mira]) => ({ id, como: await mira().catch(e => { console.error(`No responde ${id}:`, e.message); return 'mal' }) }))) })

// Las dos cosas que se pueden hacer desde ahí. Valen con los cambios parados: si no, no se podrían reanudar
// Cierra la lista, como npm run base: se puede mirar, pero nadie puede entrar ni cambiar nada, tampoco el equipo
export const para = (a, clave, si) => toca(a, clave, async (sql, yo) => {
  if (!puede(rolDe(yo), 'estado')) return { igual: true, noPuede: true }
  await sql`select 1 from republica.estado for update` // espera a que acaben los cambios a medias, como abre() en copia.js
  if (!(await sql`update republica.estado set abierta = ${!si} where abierta = ${si} returning abierta`).length) return { igual: true }
  await apunta(sql, yo, si ? 'para-cambios' : 'reanuda-cambios', null); return {}
}, true)
// Guardarla tarda, así que se mira antes si puede y se apunta después, cuando ya está hecha
export async function copia(a, clave) {
  const r = await toca(a, clave, async (sql, yo) => ({ igual: true, noPuede: !puede(rolDe(yo), 'estado') }), true); if (r.fuera || r.noPuede) return r
  const { personas } = await guardaAMano(); return toca(a, clave, async (sql, yo) => { await apunta(sql, yo, 'hace-copia', null, { personas }); return { personas } }, true)
}
