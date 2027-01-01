// La toma de posesión: con qué palabras se jura el cargo, de quién se recibe la cartera y cómo se cuenta en X
import { embajada } from './embajadas.js'
import { enX } from './panel.js'

// Las fórmulas son estas para que nadie escriba otra cosa. Su id se guarda con cada jura, así que no se cambia
export const FORMULAS = { juro: 'Juro', prometo: 'Prometo', imperativo: 'Prometo, por imperativo legal', sudo: 'sudo prometo', viernes: 'Prometo no desplegar en viernes' }
export const esFormula = v => typeof v === 'string' && Object.hasOwn(FORMULAS, v)

const misma = (x, y) => x?.toLowerCase() === y?.toLowerCase()
// Quienes han jurado, por orden. gente: la que sale en el mapa, con jura: [fórmula, cuándo]
const hanJurado = gente => gente.filter(g => g.jura).sort((x, y) => x.jura[1] < y.jura[1] ? -1 : 1)
// Hay una sola cartera, que pasa de mano en mano: la entrega la última persona que juró. { de: de quién la recibe g, a: a quién se la dio después }. No se guarda: si alguien de en medio se va, se la dio la anterior
export function pasaLaCartera(g, gente) {
  const t = g.jura?.[1], otras = hanJurado(gente).filter(x => !misma(x.a, g.a)); return { de: otras.findLast(x => !t || x.jura[1] < t), a: t && otras.find(x => x.jura[1] > t) }
}
// Si con el cargo ha abierto la embajada del país donde vive
export const abreEmbajada = g => !!g.e && !!g.abrio?.some(([e]) => e === g.e)
export const cuentaJura = g => enX(`He tomado posesión como ${g.k[0]} en la República del Simcluster${abreEmbajada(g) ? ` y he abierto su embajada en ${embajada(g.e)}` : ''}.\n\n«${FORMULAS[g.jura[0]]}»`, g.ver)
