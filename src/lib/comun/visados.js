// El pasaporte de alguien: un visado por cada cosa que ha hecho en el país y, si es el tuyo, un hueco por cada una que te falta. Sale de la lista y de lo que contestan /api/concursos y /api/ideas
import { concurso, primera } from './concursos.js'
import { FUERA } from './embajadas.js'

const misma = (x, y) => x?.toLowerCase() === y?.toLowerCase()
export const suyas = (l = [], a) => l.filter(x => misma(x.a, a))

// g: de quién es, { a, n, t, p, e, frente, abrio, j, k, jura }. propio: si lo mira esa persona. Si ha votado, o qué le falta, solo lo ve ella
// Devuelve [{ id, que, … }]: que dice qué visado es, y los huecos llevan falta y la ruta donde se consigue. De lo que no ha llegado, no dice nada
export function visados(g, { concursos = [], ideas } = {}, propio = false) {
  const { abrio = [] } = g, falta = (id, que, ruta, de) => propio ? [{ id, que, falta: true, ruta, de }] : [], sus = suyas(ideas, g.a), firmadas = ideas?.filter(i => i.firmada).length
  return [
    { id: 'entrada', que: 'entrada', n: g.n, t: g.t, p: g.p, e: g.e },
    ...g.frente ? [{ id: 'embajada', que: 'embajada', e: g.e, suya: abrio.some(([e]) => e === g.e) }] : g.p === FUERA && !g.e ? falta('pais', 'pais', '#sitio') : [], // quien ya estaba en Localhost antes de que se preguntara el país
    ...abrio.filter(([e]) => !g.frente || e !== g.e).map(([e, t]) => ({ id: `abrio-${e}`, que: 'abrio', e, t })), // la que abrió, si ya no está al frente
    ...g.j ? [{ id: 'constitucion', que: 'constitucion' }] : falta('constitucion', 'constitucion', '/api/x'),
    ...g.jura ? [{ id: 'jura', que: 'jura', f: g.jura[0], t: g.jura[1] }] : g.j && g.k ? falta('jura', 'jura', '/jura') : [],
    ...concursos.flatMap(({ id, abierto, espera, candidaturas: l }) => {
      const c = concurso(id, concursos); if (!c) return []
      const [suya] = suyas(l, g.a), ruta = `/concursos/${id}#`, gana = !!suya && !abierto && primera(c, l)?.id === suya.id, de = c.titulo, seVota = abierto && !espera
      const voto = !propio ? [] : l.some(x => x.votada) ? [{ id: `voto-${id}`, que: 'voto', de }] : seVota && l.some(x => x !== suya) ? falta(`voto-${id}`, 'voto', `${ruta}papeleta`, de) : []
      return [...suya ? [{ id: `candidatura-${id}`, que: gana ? 'gana' : 'candidatura', de, dice: suya.texto, votos: suya.votos }] : seVota ? falta(`candidatura-${id}`, 'candidatura', `${ruta}presentarse`, de) : [], ...voto]
    }),
    ...!ideas ? [] : sus.length ? [{ id: 'ideas', que: 'ideas', cuantas: sus.length, firmas: sus.reduce((n, i) => n + i.firmas, 0) }] : falta('ideas', 'ideas', '/ideas'),
    ...!ideas || !propio ? [] : firmadas ? [{ id: 'firmas', que: 'firmas', cuantas: firmadas }] : falta('firmas', 'firmas', '/ideas'),
  ]
}
