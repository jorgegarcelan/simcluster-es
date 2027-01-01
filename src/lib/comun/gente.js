// Lo que enseña /gente. Se calcula con la gente del mapa, por orden de llegada
import { arroba } from './arroba.js'
import { FUERA, pais, sitio } from './embajadas.js'
import { semilla } from './grabado.js'
import { diaDe, enX } from './panel.js'
import { PROVINCIAS } from './provincias.js'
import { llano } from './textoDeIdea.js'

// A quién le toca hoy. Sale de la fecha y de quien ya estaba ayer, para que no cambie a media mañana porque llegue alguien. Si no había nadie, de quien haya
export function cargoDelDia(gente, ahora) {
  const hoy = diaDe(ahora), con = gente.filter(g => g.k), antes = con.filter(g => diaDe(g.t) < hoy), l = antes.length ? antes : con
  return l[semilla(hoy) % (l.length || 1)]
}
export const cuentaCargo = ({ a, k }, mio) => enX(mio ? `Hoy el cargo del día de la República del Simcluster es el mío: ${k}.` : `Hoy el cargo del día de la República del Simcluster es ${k}, de @${a}. Enhorabuena.`, '/gente')

// Lo que se cuenta en X del pasaporte de otra persona. No la menciona: lo puede publicar cualquiera, y le llegaría un aviso cada vez. Quién es ya lo dice la tarjeta del enlace
// gente: la del mapa. Nada si no tiene cargo o no sale en él: de quien se ha quitado, la web no ofrece que la enseñen
export const presenta = (g, gente = []) => g.k && gente.some(x => x.a === g.a) ? enX(`En la República del Simcluster ya hay quien se encarga de esto: ${g.k[0]}. Y lo lleva muy bien.`, g.ver) : null

// Dónde se busca. Con arroba delante, solo en las arrobas. De quien vive fuera, su país, porque «Vivo fuera de España» lo diría de cualquiera
const dice = ({ a, k, p, e }, arroba) => llano((arroba ? [a] : [a, k ?? 'sin cargo', sitio(p, e), p === FUERA ? e && pais(e) : PROVINCIAS[p]?.[0]]).join(' '))
// Lo que se encuentra. cual: toda, la de la provincia de quien mira o la que ha llegado hoy. Quien acaba de llegar va primero
export const filtra = (gente, { texto = '', cual = 'toda', yo, ahora }) => {
  const arroba = texto.trim().startsWith('@'), q = llano(texto.trim().replace(/^@/, '')), hoy = diaDe(ahora)
  return gente.filter(g => (cual === 'mia' ? g.p === yo?.p : cual === 'hoy' ? diaDe(g.t) === hoy : true) && (!q || dice(g, arroba).includes(q))).reverse()
}
// Si se ha buscado una arroba y no sale nadie, a quién se puede citar. l: lo que se ha encontrado
export const quienFalta = (l, { texto, cual }) => !l.length && cual === 'toda' ? arroba(texto) : null
