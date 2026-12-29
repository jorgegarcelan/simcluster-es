// Cómo está la web, hacer una copia y parar los cambios o reanudarlos. Todo es solo del superadmin
import { puede } from '../../../../lib/comun/equipo.js'
import { hace, mira } from '../../../../lib/servidor/equipo.js'
import { copia, estado, para, servicios } from '../../../../lib/servidor/estado.js'

export const maxDuration = 60 // como la copia de cada noche

export const GET = mira(async (yo, { servicios: fuera }) => !puede(yo.rol, 'estado') ? { noPuede: true } : fuera !== undefined ? servicios() : estado())
export const POST = hace((a, clave) => copia(a, clave))
export const PUT = hace((a, clave, { parados }) => typeof parados === 'boolean' ? para(a, clave, parados) : { mal: 'No se sabe qué hay que cambiar.' })
