// Dónde va cada cosa en el mapa. La forma de las provincias sale de src/lib/comun/geo.js; los nombres, de src/lib/comun/provincias.js
import { embajada, FUERA } from '../../lib/comun/embajadas.js'
import { GEO } from '../../lib/comun/geo.js'
import { caja } from '../../lib/comun/provincia.js'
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

// En una pantalla estrecha se ve el mismo dibujo, recortado para que España entera la llene: Canarias se arrima a la Península, por debajo, y las dos fichas de fuera van al este. El recorte lo hace territorio.module.css, con estos mismos números
export const ESTRECHA = { x: 244, y: 90, w: 756, h: 732 }, ISLAS = ['35', '38']
// Lo que se mueve cada cosa ahí: [dx, dy, a qué tamaño]
export const mueve = id => ISLAS.includes(id) ? [230, 92, 1] : RAROS.includes(id) ? [765, 265, 1.2] : [0, 0, 1]

// Cuánto se aclara una provincia según la gente que vive en ella: 0, donde no vive nadie, y 4, donde más
const DESDE = [1, 3, 6, 12]
export const nivel = n => DESDE.filter(d => n >= d).length

// Los nombres que van en el mar, con una raya si están lejos, y los que hay que mover un poco para que quepan
const MAR = { '48': [604, 80, true], '20': [672, 100, true], '01': [724, 128, true], '51': [488, 670], '52': [628, 714], '38': [150, 640], '35': [238, 624], '07': [905, 440], '36': [258, 262], '12': [812, 352], '43': [836, 322], '03': [778, 494] }
const AJUSTE = { '26': [0, 2], '39': [-2, -4], '11': [-5, -6], '08': [2, 0], '28': [0, 6], '33': [0, 2], '14': [0, -4], '29': [6, 0], '40': [-2, 5], '34': [-1, -8], '46': [-5, 0], '25': [-3, 0], '17': [-2, 0] }
const FICHA = { [FUERA]: [105, 318], [FALTA]: [105, 214] }
export const enElMar = id => !!MAR[id]

// e: cuánto se encoge la letra cuando el mapa está cerca
export function rotulo(id, e = 1) {
  const g = GEO[id], [dx, dy] = AJUSTE[id] ?? [0, 0], [x, y, linea] = MAR[id] ?? FICHA[id] ?? [g.x + dx, g.y + dy], lineas = (SITIOS[id][3] ?? nombre(id)).split('|')
  return { x, guia: linea && `M${g.x} ${g.y}L${x} ${y + (y < g.y ? 7 : -11)}`, lineas: lineas.map((texto, i) => ({ texto, y: y + (4 + (i - (lineas.length - 1) / 2) * 12.5) * e })) }
}

// En una pantalla estrecha no caben los 52 nombres a un tamaño que se lea: salen los que caben con aire alrededor. Primero la elegida, la tuya y las cinco con más gente y, después, las que son tan anchas como su nombre. Los demás se leen al acercarse. conFotos: si además van las fotos, que entonces caben menos
export const LETRA = 24
const ancha = t => [...t].reduce((n, c) => n + (/[MmWw@]/.test(c) ? .9 : /[ILijl.,/ ]/.test(c) ? .34 : /[A-ZÁÉÍÓÚÑ]/.test(c) ? .7 : .58), 0) * LETRA
const PRUEBA = [0, -14, 14, -26, 26]
export function losQueCaben(por, elegida, tuya, conFotos = false) {
  const fijas = new Set([elegida, tuya, ...[...por].filter(([id]) => GEO[id]).sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([id]) => id)]), [ax, ay] = conFotos ? [30, 22] : [16, 12]
  const area = id => { const { w, h } = caja(id); return w * h }, orden = Object.keys(GEO).sort((a, b) => (b === elegida) - (a === elegida) || (b === tuya) - (a === tuya) || (por.get(b)?.length ?? 0) - (por.get(a)?.length ?? 0) || area(b) - area(a))
  const puestos = []
  for (const id of orden) {
    const lineas = (SITIOS[id][3] ?? nombre(id)).split('|'), [dx, dy] = mueve(id), w = Math.max(...lineas.map(ancha)), h = LETRA * lineas.length; if (!fijas.has(id) && w > caja(id).w * (conFotos ? 1.1 : 1.4)) continue
    const { x, y, w: vw, h: vh } = ESTRECHA, ciudad = ['51', '52'].includes(id), mar = [...ISLAS, '07'].includes(id) || ciudad, [mx, my] = ciudad ? [caja(id).x + caja(id).w + w / 2 + 4, MAR[id][1]] : mar ? MAR[id] : [GEO[id].x, GEO[id].y], cx = Math.max(x + w / 2 + 6, Math.min(x + vw - w / 2 - 6, mx + dx)) // las islas llevan su nombre en el mar, y Ceuta y Melilla, al lado: encima las taparía
    for (const sube of PRUEBA) {
      const c = { id, x: cx - w / 2, y: my + dy + sube - h / 2, w, h, mar }; if (c.y < y || c.y + h > y + vh) continue
      if (puestos.some(p => c.x < p.x + p.w + ax && p.x < c.x + c.w + ax && c.y < p.y + p.h + ay && p.y < c.y + c.h + ay)) continue
      puestos.push({ ...c, cx, lineas: lineas.map((texto, i) => ({ texto, y: c.y + LETRA * (i + .8) })) }); break
    }
  }
  return puestos
}
