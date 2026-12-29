// Qué ha hecho el equipo. Solo lo ve el superadmin, y no hay forma de cambiarlo desde aquí
import { puede } from '../../../../lib/comun/equipo.js'
import { mira } from '../../../../lib/servidor/equipo.js'
import { registro } from '../../../../lib/servidor/registro.js'

export const GET = mira(async (yo, q) => puede(yo.rol, 'registro') ? registro(q) : { noPuede: true })
