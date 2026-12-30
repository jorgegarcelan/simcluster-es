// «Entrar con X»: manda a X a dar el permiso. La vuelta está en vuelve/. Desde una citación lleva ?cita= con el motivo, para contar cuánta gente entra así
import { esMotivo } from '../../../lib/comun/citaciones.js'
import { abre, sale, sesion } from '../../../lib/servidor/galletas.js'
import { busca, estaCerrada } from '../../../lib/servidor/lista.js'
import { hayClaves, ida } from '../../../lib/servidor/x.js'

export async function GET(pet) {
  const va = (location, cookie) => new Response(null, { status: 303, headers: { location, 'cache-control': 'no-store', ...(cookie && { 'set-cookie': cookie }) } })
  // Quien ya ha entrado en este navegador no vuelve a pasar por X, que cobra cada vez
  const { a, clave } = sesion(pet), g = a && await busca(a, clave).catch(() => null); if (g?.j) return va('/', abre(g.a, clave, pet))
  if (!hayClaves()) return va('/#x=cerrado')
  if (await estaCerrada().catch(() => false)) return va('/#x=parada') // al volver no podría entrar
  const { recuerda, url } = ida(pet), por = new URL(pet.url).searchParams.get('cita'); return va(url, sale(recuerda, pet, esMotivo(por) ? por : undefined))
}
