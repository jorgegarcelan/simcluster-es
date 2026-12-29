// Dónde va cada cosa en el mapa. La forma de las provincias sale de src/lib/comun/geo.js; los nombres, de src/lib/comun/provincias.js
import { embajada, FUERA } from '../../lib/comun/embajadas.js'
import { GEO } from '../../lib/comun/geo.js'
import { PROVINCIAS } from '../../lib/comun/provincias.js'

export { FUERA }
export const FALTA = 'xx', RAROS = [FUERA, FALTA] // fuera de España, y quien todavía no ha dicho dónde vive
export const SITIOS = { ...PROVINCIAS, [FALTA]: ['Sin provincia', 'Sin empadronar', 'Falta que digan dónde viven.'] }
export const nombre = p => SITIOS[p][1]
export const largo = p => p === FUERA ? 'Fuera de España' : SITIOS[p][0]
// Quien vive fuera, por embajadas: [[país, su gente]…], de más gente a menos. En '', al final, quien no ha dicho el país. primero: el que va delante de todos
export const embajadas = (gente, primero) => [...Map.groupBy(gente, g => g.e ?? '')].sort(([a, x], [b, y]) => (b === primero) - (a === primero) || !a - !b || y.length - x.length || embajada(a).localeCompare(embajada(b), 'es'))

// Lo que se ve del dibujo: la tierra va de 12 a 988 y de 102 a 721, y alrededor están los nombres que van en el mar
export const VISTA = { x: 0, y: 62, w: 1004, h: 684 }
// Esos dos no salen en el mapa de España: cada uno es una ficha en el Atlántico
export const DIBUJOS = { ...Object.fromEntries(Object.entries(GEO).map(([id, g]) => [id, g.d])), [FUERA]: 'M34 300h142v84h-142z', [FALTA]: 'M34 196h142v84h-142z' }

// Cuánto se aclara una provincia según la gente que vive en ella: 0, donde no vive nadie, y 4, donde más
const DESDE = [1, 3, 6, 12]
export const nivel = n => DESDE.filter(d => n >= d).length

// Los nombres que van en el mar, con una raya si están lejos, y los que hay que mover un poco para que quepan
const MAR = { '48': [604, 80, true], '20': [672, 100, true], '01': [724, 128, true], '51': [520, 690, true], '52': [664, 728, true], '38': [150, 640], '35': [238, 624], '07': [905, 440], '36': [258, 262], '12': [812, 352], '43': [836, 322], '03': [778, 494] }
const AJUSTE = { '26': [0, 2], '39': [-2, -4], '11': [-5, -6], '08': [2, 0], '28': [0, 6], '33': [0, 2], '14': [0, -4], '29': [6, 0], '40': [-2, 5], '34': [-1, -8], '46': [-5, 0], '25': [-3, 0], '17': [-2, 0] }
const FICHA = { [FUERA]: [105, 318], [FALTA]: [105, 214] }
export const enElMar = id => !!MAR[id]

// e: cuánto se encoge la letra cuando el mapa está cerca
export function rotulo(id, e = 1) {
  const g = GEO[id], [dx, dy] = AJUSTE[id] ?? [0, 0], [x, y, linea] = MAR[id] ?? FICHA[id] ?? [g.x + dx, g.y + dy], lineas = (SITIOS[id][3] ?? nombre(id)).split('|')
  return { x, guia: linea && `M${g.x} ${g.y}L${x} ${y + (y < g.y ? 7 : -11)}`, lineas: lineas.map((texto, i) => ({ texto, y: y + (4 + (i - (lineas.length - 1) / 2) * 12.5) * e })) }
}
