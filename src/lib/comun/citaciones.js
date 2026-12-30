// Las citaciones: un papel que manda a alguien al Registro Civil a por su DNIA. No se guarda a quién se cita: va en la dirección, con el motivo, y quien la publica en X es quien cita. Solo se cuenta cuántas se hacen, por día y por motivo
import { enX } from './panel.js'

// Los motivos son estos y no se pueden escribir otros, para que nadie use el papel para meterse con alguien. El id va en los enlaces ya publicados, así que no se cambia. El primero es el que sale si no se elige
export const MOTIVOS = {
  dnia: 'Andar por X sin DNIA',
  viernes: 'Desplegar un viernes por la tarde',
  hilos: 'Guardar hilos que no piensa leer',
  dominios: 'Comprar dominios y no montar nada',
  proyectos: 'Empezar un proyecto sin acabar los once anteriores',
  todo: 'Decir que esto lo cambia todo, otra vez',
  favor: 'Pedirle las cosas por favor a la IA y no a su equipo',
  demo: 'Enseñar una demo que solo funciona en su portátil',
  semana: 'Prometer un lanzamiento para la semana que viene',
  modelo: 'Opinar de un modelo que no ha probado',
}
const [PRIMERO] = Object.keys(MOTIVOS)
export const esMotivo = id => typeof id === 'string' && Object.hasOwn(MOTIVOS, id)
export const motivo = id => esMotivo(id) ? id : PRIMERO

const por = id => motivo(id) === PRIMERO ? '' : `?por=${id}`
export const rutaDeCita = (a, id) => `/citaciones/${a}${por(id)}`
export const imagenDeCita = (a, id) => `/citaciones/${a}/papel.png${por(id)}`

// El tuit no empieza por la arroba: X lo trataría como una respuesta, y casi nadie lo vería
export const cita = (a, id) => { const m = MOTIVOS[motivo(id)]; return enX(`Se cita a @${a} en el Registro Civil de la República del Simcluster.\n\nMotivo: ${m[0].toLowerCase()}${m.slice(1)}.`, rutaDeCita(a, id)) }

// En qué está alguien, según la gente del mapa. nada: no está, o se ha quitado, que no se dice. lista: está, sin entrar con X. dentro: no hay por qué citarle
export const comoEsta = (a, gente) => { const g = gente.find(x => x.a.toLowerCase() === a?.toLowerCase()); return { g, esta: !g ? 'nada' : g.j ? 'dentro' : 'lista' } }
