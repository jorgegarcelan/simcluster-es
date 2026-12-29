// Quién lleva la web. Lo ve todo el equipo; buscar a alguien para darle un rol, darlo y quitarlo, solo el superadmin
import { puede } from '../../../../lib/comun/equipo.js'
import { equipo, hace, halla, mira, ponRol } from '../../../../lib/servidor/equipo.js'

export const GET = mira(async (yo, { busca }) => busca !== undefined && puede(yo.rol, 'roles') ? { gente: await halla(busca) } : { equipo: await equipo() })
export const PUT = hace(ponRol)
