// Los concursos con todas sus candidaturas, para quien lleva la web. Los votos, contados, como en la página: de quién es cada uno no sale de la base. Para retirar una está /api/concursos
import { concursos } from '../../../../lib/servidor/concursos.js'
import { mira } from '../../../../lib/servidor/equipo.js'

export const GET = mira(async yo => ({ concursos: await concursos(yo.a, yo.rol) }))
