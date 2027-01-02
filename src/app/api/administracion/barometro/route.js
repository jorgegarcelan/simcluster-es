// Las encuestas del barómetro: verlas, mirar X ahora y retirar una. Todo es solo del superadmin
import { puede } from '../../../../lib/comun/equipo.js'
import { miraYa, paraElEquipo, retira } from '../../../../lib/servidor/barometro.js'
import { hace, mira } from '../../../../lib/servidor/equipo.js'

export const maxDuration = 30

export const GET = mira(yo => puede(yo.rol, 'encuestas') ? paraElEquipo() : { noPuede: true })
export const PUT = hace((a, clave) => miraYa(a, clave))
export const DELETE = hace((a, clave, { id }) => retira(a, clave, String(id ?? '')))
