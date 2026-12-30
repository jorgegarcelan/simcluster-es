// Cuántas citaciones se han hecho y cuánta gente ha entrado por ellas. Lo ve todo el equipo
import { citaciones } from '../../../../lib/servidor/citaciones.js'
import { mira } from '../../../../lib/servidor/equipo.js'

export const GET = mira(citaciones)
