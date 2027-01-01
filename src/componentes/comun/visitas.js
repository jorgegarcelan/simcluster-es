// De cada visita se cuenta la página, sin lo que lleve detrás de «?» o de «#». Los pasaportes cuentan todos como el mismo, y las citaciones y las postales también:
// su dirección lleva la arroba de alguien, y en las visitas no pinta nada quién mira a quién. La de una postal es lo que hace falta para abrirla. Las de /administracion no se cuentan: son del equipo
export const cual = ruta => ruta.replace(/^\/u\/.+/, '/u/[u]').replace(/^\/citaciones\/.+/, '/citaciones/[a]').replace(/^\/postales\/.+/, '/postales/[id]')
export const anonima = v => { const { origin, pathname } = new URL(v.url); return /^\/administracion(\/|$)/.test(pathname) ? null : { ...v, url: origin + cual(pathname) } }
