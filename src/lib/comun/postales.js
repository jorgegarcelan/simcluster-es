// Las postales: de alguien del país a otra persona del país, desde donde vive. Llegan al buzón, y quien quiera las publica en X
import { sitio } from './embajadas.js'
import { enX } from './panel.js'

// Los mensajes son estos y no se pueden escribir otros, para que nadie use el correo para meterse con alguien. El id se guarda con cada postal, así que no se cambia
export const MENSAJES = {
  llegas: 'Acabas de llegar y ya tienes correo. Esto es un país serio.',
  compila: 'Te escribo mientras compila. Tengo para rato.',
  contexto: 'He perdido el contexto, pero de ti me acuerdo.',
  wifi: 'El wifi va regular. La gente, muy bien.',
  bar: 'Hemos encontrado un bar con enchufes. No se lo digas a nadie.',
  derbi: 'Os vamos a pasar en el mapa. Un abrazo, sin rencor.',
  firma: 'Tengo una idea puesta y me falta tu firma. Luego la lees.',
  voto: 'Acuérdate de votar. No te digo a quién, que es secreto.',
  gracias: 'Gracias por lo del otro día. Tú ya sabes qué.',
  vuelvo: 'Vuelvo el lunes. Si se cae producción, el martes.',
}
export const [MENSAJE] = Object.keys(MENSAJES) // el que sale si no se elige
export const esMensaje = m => typeof m === 'string' && Object.hasOwn(MENSAJES, m)
export const esPostal = id => typeof id === 'string' && /^[0-9a-f]{24}$/.test(id)

export const rutaDePostal = id => `/postales/${id}`
export const escribeA = a => `/postales?a=${a}`
// El tuit no empieza por la arroba, como el de las citaciones
export const publica = ({ id, para, p, e, m }) => enX(`Una postal de ${sitio(p, e)} para @${para}.\n\n«${MENSAJES[m]}»`, rutaDePostal(id))
// Lo que se lee de ella si no se ve
export const enPalabras = ({ de, para, p, e, m }) => `Postal de ${sitio(p, e)}, de @${de} para @${para}: «${MENSAJES[m]}»`
