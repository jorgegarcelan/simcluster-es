// Cuántas postales se han mandado y con qué mensaje. Lo ve todo el equipo
import { mira } from '../../../../lib/servidor/equipo.js'
import { cuantas } from '../../../../lib/servidor/postales.js'

export const GET = mira(cuantas)
