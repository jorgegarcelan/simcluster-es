// Las personas de la lista, para quien lleva la web. Verlas puede todo el equipo; cambiar algo, quitar a alguien y los vetos, desde admin
import { puede } from '../../../../lib/comun/equipo.js'
import { hace, mira } from '../../../../lib/servidor/equipo.js'
import { buscaCargo, cambiaProvincia, cargoDeTuit, cierraSesiones, eligeCargo, escribeCargo, levanta, personas, quitaA, sacaDelMapa, una, vetos } from '../../../../lib/servidor/personas.js'

export const maxDuration = 120 // buscar los tuits de alguien y sacarle un cargo puede tardar

export const GET = mira(async (yo, { n, vetos: ve }) => n !== undefined ? una(yo, n) : ve !== undefined && puede(yo.rol, 'quitar') ? { vetos: await vetos(yo) } : { personas: await personas() })
// Una cosa cada vez, según lo que llegue
export const PUT = hace((a, clave, { n, ...d }, ip) => d.propuesta !== undefined ? eligeCargo(a, clave, n, d.propuesta) : d.enlace !== undefined ? cargoDeTuit(a, clave, n, d.enlace, ip) : d.busca === true ? buscaCargo(a, clave, n, ip) : d.cargo !== undefined ? escribeCargo(a, clave, n, d.cargo, d.porque)
  : d.provincia !== undefined ? cambiaProvincia(a, clave, n, d.provincia, d.pais)
  : d.mapa === false ? sacaDelMapa(a, clave, n) : d.sesiones === false ? cierraSesiones(a, clave, n) : d.veto === false ? levanta(a, clave, n) : { mal: 'No se sabe qué hay que cambiar.' })
export const DELETE = hace((a, clave, { n, veta }) => quitaA(a, clave, n, veta === true))
