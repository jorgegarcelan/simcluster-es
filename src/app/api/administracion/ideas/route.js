// Las ideas y las enmiendas, para quien lleva la web. Para retirar una está /api/ideas
import { mira } from '../../../../lib/servidor/equipo.js'
import { ideas } from '../../../../lib/servidor/ideas.js'

export const GET = mira(async yo => ({ ideas: await ideas(yo.a, yo.rol) }))
