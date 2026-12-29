// Las ideas y las enmiendas, para quien lleva la web. Para retirar una está /api/ideas
import { hace, mira } from '../../../../lib/servidor/equipo.js'
import { ideas, recupera } from '../../../../lib/servidor/ideas.js'

export const GET = mira(async yo => ({ ideas: await ideas(yo.a, yo.rol) }))
// Volver a publicar una que se había retirado, solo el superadmin
export const PUT = hace((a, clave, d) => recupera(a, clave, String(d.retirada ?? '')))
