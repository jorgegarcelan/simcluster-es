// Cómo se dibuja cada provincia en el mapa. La forma y los colores salen de src/lib/comun/geo.js; los nombres, de src/lib/comun/provincias.js
import { GEO } from '../../lib/comun/geo.js'
import { PROVINCIAS } from '../../lib/comun/provincias.js'

export const TIERRA = ['#bfe6cd', '#a3d9b8', '#d5f0de', '#8ccba6', '#e6f7ec']
export const FUERA = '00', FALTA = 'xx', RAROS = [FUERA, FALTA] // fuera de España, y quien todavía no ha dicho dónde vive
export const SITIOS = { ...PROVINCIAS, [FALTA]: ['Sin provincia', 'Sin empadronar', 'Falta que digan dónde viven.'] }
export const nombre = p => SITIOS[p][1]

// Los rótulos que van en el mar, con una raya si están lejos, y los que hay que mover un poco para que quepan
const MAR = { '48': [604, 80, true], '20': [672, 100, true], '01': [724, 128, true], '51': [520, 690, true], '52': [664, 728, true], '38': [150, 640], '35': [238, 624], '07': [905, 440], '36': [258, 262], '12': [812, 352], '43': [836, 322], '03': [778, 494], [FUERA]: [130, 400], [FALTA]: [130, 300] }
const AJUSTE = { '26': [0, 2], '39': [-2, -4], '11': [-5, -6], '08': [2, 0], '28': [0, 6], '33': [0, 2], '14': [0, -4], '29': [6, 0], '40': [-2, 5], '34': [-1, -8], '46': [-5, 0], '25': [-3, 0], '17': [-2, 0] }
export const enElMar = id => !!MAR[id]

export function rotulo(id) {
  const g = GEO[id], [dx, dy] = AJUSTE[id] ?? [0, 0], [x, y, linea] = MAR[id] ?? [g.x + dx, g.y + dy], lineas = (SITIOS[id][3] ?? nombre(id)).split('|')
  return { x, guia: linea && `M${g.x} ${g.y}L${x} ${y + (y < g.y ? 7 : -11)}`, lineas: lineas.map((texto, i) => ({ texto, y: y + 4 + (i - (lineas.length - 1) / 2) * 12.5 })) }
}
