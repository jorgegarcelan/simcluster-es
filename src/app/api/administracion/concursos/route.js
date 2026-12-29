// Los concursos con todas sus candidaturas, para quien lleva la web. Los votos, contados, como en la página: de quién es cada uno no sale de la base. Para retirar una está /api/concursos
// Cambiar cuándo se cierra uno y apuntar qué ha ganado, solo el superadmin
import { cierraYa, concursos, ponFecha, ponGanador } from '../../../../lib/servidor/concursos.js'
import { hace, mira } from '../../../../lib/servidor/equipo.js'

export const GET = mira(async yo => ({ concursos: await concursos(yo.a, yo.rol) }))
// Una cosa cada vez, según lo que llegue
export const PUT = hace((a, clave, { id, ...d }) => d.hasta !== undefined ? ponFecha(a, clave, id, d.hasta) : d.cierra === true ? cierraYa(a, clave, id) : d.gana !== undefined ? ponGanador(a, clave, id, d.gana) : { mal: 'No se sabe qué hay que cambiar.' })
