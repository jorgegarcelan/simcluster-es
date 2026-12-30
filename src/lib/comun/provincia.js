// Lo que enseñan /provincias y la página de cada una. Se calcula con la gente del mapa: lo único que se guarda es quién estrenó cada una
import { GEO } from './geo.js'
import { semilla } from './grabado.js'
import { cuentaDerbi, curva, derbi, FUNDACION, IDS, porCerca, puesto } from './panel.js'
import { PROVINCIAS } from './provincias.js'

// Cuánta gente vive en cada una: { 28: 21, … }. gente: la del mapa. Quien vive fuera o no ha dicho dónde no cuenta
export const cuantos = gente => Object.fromEntries([...Map.groupBy(gente.filter(g => GEO[g.p]), g => g.p)].map(([p, l]) => [p, l.length]))
// Cambia cuando cambia cuánta gente vive en alguna: va en la dirección de la imagen del mapa
export const clave = hay => semilla(JSON.stringify(hay)).toString(36)
const enMapa = hay => new Map(Object.entries(hay).map(([p, length]) => [p, { length }])) // como lo esperan derbi y puesto
// Todas, primero donde más gente vive y, al final, las que están por estrenar, por su nombre: [{ p, n, puesto }]
export const enOrden = hay => IDS.map(p => ({ p, n: hay[p] ?? 0, puesto: puesto(p, enMapa(hay)) })).sort((x, y) => y.n - x.n || PROVINCIAS[x.p][1].localeCompare(PROVINCIAS[y.p][1], 'es', { numeric: true }))

// Una provincia. gente: quien vive en ella, por orden de llegada. hay: lo que da cuantos()
export function provincia(p, gente, hay, ahora) {
  const por = enMapa(hay), dias = curva(gente.map(g => g.t), ahora), d = derbi(p, por)
  return { n: gente.length, puesto: puesto(p, por), derbi: d, dias, hoy: dias.at(-1) - (dias.at(-2) ?? dias.at(-1)), historia: historia(gente), vecinas: porCerca(p, IDS.filter(x => x !== p)).slice(0, 6).map(x => ({ p: x, n: hay[x] ?? 0 })), vacias: IDS.filter(x => !hay[x]).length }
}

// Cuándo ha llegado quien vive en ella ahora: la primera persona, las que hacen un número redondo y la última: [{ t, g, que, n }]
// Es la fecha en que se apuntaron, porque de cuándo se mudó cada cual no se guarda nada. Quién la estrenó va aparte
const REDONDOS = [5, 10, 25, 50, 100, 250, 500, 1000]
export function historia(gente) {
  const n = gente.length, hechos = [...n ? [[1, 'primera']] : [], ...REDONDOS.filter(r => r <= n).map(r => [r, 'redondo']), ...n > 1 && !REDONDOS.includes(n) ? [[n, 'ultima']] : []]
  return hechos.map(([i, que]) => ({ t: gente[i - 1].t ?? new Date(FUNDACION).toISOString(), g: gente[i - 1], que, n: i }))
}

// La imagen que enseña X. Lleva lo mismo que se ve en ella, para que no se quede con la vieja cuando cambia. ya: si está estrenada, que puede haberse quedado sin nadie
export const cartel = (p, n, d, ya) => `/provincias/${p}/cartel.png?v=${n}${d ? `-${d.rival}-${d.suyos}` : ''}${!n && ya ? '-estrenada' : ''}`
export const enCartel = (n, d, ya) => d ? cuentaDerbi(d) : n ? 'En el resto del país no vive nadie todavía.' : ya ? 'Ahora no vive nadie.' : 'Quien llegue primero la estrena.'

// La caja en la que cabe el dibujo de una provincia: { x, y, w, h }. Los trazos de geo.js solo llevan M y L, que dicen el punto, l, que dice cuánto se mueve, y z
const cajas = new Map()
export function caja(p) {
  if (cajas.has(p)) return cajas.get(p)
  let x = 0, y = 0, a = Infinity, b = Infinity, c = -Infinity, e = -Infinity
  for (const [, que, l] of GEO[p].d.matchAll(/([MLl])([^MLlz]*)/g)) {
    const n = l.match(/-?\d*\.?\d+/g).map(Number)
    for (let i = 0; i < n.length; i += 2) { [x, y] = que === 'l' ? [x + n[i], y + n[i + 1]] : [n[i], n[i + 1]]; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y) }
  }
  const r = { x: a, y: b, w: c - a, h: e - b }; cajas.set(p, r); return r
}
