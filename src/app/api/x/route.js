// «Entrar con X»: manda a X a dar el permiso. La vuelta está en vuelve/. Desde una citación lleva ?cita= con el motivo, para contar cuánta gente entra así; desde una idea o una candidatura, ?de= con su página, para volver a ella
import { esMotivo } from '../../../lib/comun/citaciones.js'
import { seVuelve } from '../../../lib/comun/vuelta.js'
import { abre, sale, sesion } from '../../../lib/servidor/galletas.js'
import { busca, estaCerrada } from '../../../lib/servidor/lista.js'
import { hayClaves, ida } from '../../../lib/servidor/x.js'

export async function GET(pet) {
  const va = (location, cookie) => new Response(null, { status: 303, headers: { location, 'cache-control': 'no-store', ...(cookie && { 'set-cookie': cookie }) } })
  const q = new URL(pet.url).searchParams, por = q.get('cita'), de = seVuelve(q.get('de')) ? q.get('de') : undefined
  // Quien ya ha entrado en este navegador no vuelve a pasar por X, que cobra cada vez
  const { a, clave } = sesion(pet), g = a && await busca(a, clave).catch(() => null); if (g?.j) return va(de ?? '/', abre(g.a, clave, pet))
  if (!hayClaves()) return va('/#x=cerrado')
  if (await estaCerrada().catch(() => false)) return va('/#x=parada') // al volver no podría entrar
  const { recuerda, url } = ida(pet); return va(url, sale(recuerda, pet, de ?? (esMotivo(por) ? por : undefined)))
}
