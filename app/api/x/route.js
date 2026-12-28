// «Entrar con X»: manda a X a dar el permiso. La vuelta está en vuelve/
import { sale } from '../../../lib/espera/galletas.js'
import { hayClaves, ida } from '../../../lib/espera/x.js'

export function GET(pet) {
  if (!hayClaves()) return new Response(null, { status: 303, headers: { location: '/#x=cerrado', 'cache-control': 'no-store' } })
  const { recuerda, url } = ida(pet)
  return new Response(null, { status: 303, headers: { location: url, 'cache-control': 'no-store', 'set-cookie': sale(recuerda, pet) } })
}
