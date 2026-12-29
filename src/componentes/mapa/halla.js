// Lo que encuentra el buscador del mapa
import { embajada, FUERA, pais } from '../../lib/comun/embajadas.js'
import { llano } from '../../lib/comun/textoDeIdea.js'
import { embajadas, FALTA, largo, nombre, SITIOS } from './provinciasDelMapa.js'

const TODAS = Object.keys(SITIOS).filter(p => p !== FALTA).sort((a, b) => largo(a).localeCompare(largo(b), 'es')).map(p => ({ p, dice: [llano(largo(p)), llano(nombre(p))] }))
// 0: empieza por lo escrito. 1: lo hace alguna de sus palabras. 2: lo lleva dentro. null: no está
const encaja = (dice, q) => { const l = dice.flatMap(t => t.startsWith(q) ? 0 : new RegExp(`[^a-z0-9]${q.replace(/\W/g, '\\$&')}`).test(t) ? 1 : t.includes(q) ? 2 : []); return l.length ? Math.min(...l) : null }

// Lo que se encuentra: provincias y embajadas abiertas, por su nombre o por el que tienen en la República, y gente, por su arroba. Sin escribir nada, salen todas las provincias
export function halla(texto, gente) {
  const arroba = texto.trim().startsWith('@'), q = llano(texto.trim().replace(/^@/, '')); if (!q) return arroba ? [] : TODAS.map(({ p }) => ({ p }))
  const l = [...(arroba ? [] : [...TODAS.map(({ p, dice }) => ({ p, va: encaja(dice, q) })), ...embajadas(gente.filter(g => g.e)).map(([e, { length: n }]) => ({ p: FUERA, e, n, va: encaja([llano(pais(e)), llano(embajada(e))], q) }))]), ...gente.map(g => ({ p: g.p ?? FALTA, g, va: encaja([llano(g.a)], q) }))]
  return l.filter(x => x.va !== null).sort((a, b) => a.va - b.va).slice(0, 8)
}
