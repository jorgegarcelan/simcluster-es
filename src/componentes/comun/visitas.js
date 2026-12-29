// De cada visita se cuenta la página, sin lo que lleve detrás de «?» o de «#». Los pasaportes cuentan todos como el mismo:
// su dirección es un enlace personal, y en las visitas no pinta nada quién mira a quién. Las de /administracion no se cuentan: son del equipo
export const cual = ruta => ruta.replace(/^\/u\/.+/, '/u/[u]')
export const anonima = v => { const { origin, pathname } = new URL(v.url); return /^\/administracion(\/|$)/.test(pathname) ? null : { ...v, url: origin + cual(pathname) } }
