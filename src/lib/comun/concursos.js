// Los concursos, en orden. Para abrir uno, añádelo aquí: sus páginas salen solas
import { pega } from './textoDeIdea.js'

// id: con lo que se guardan las candidaturas y los votos, y su dirección, así que no se cambia. pide: qué se presenta. largo: cuántos caracteres puede tener. imagenes: cuántas se pueden poner. hasta: cuándo se cierra. gano: lo que ganó, tal cual se presentó. Se apunta al cerrarse, porque quien se va de la lista se lleva su voto y el recuento cambia
export const CONCURSOS = [
  { id: 'moneda', titulo: 'La moneda y los billetes', que: 'El país no tiene dinero. Falta decidir cómo se llama y cómo son sus monedas y sus billetes.', gana: 'La propuesta que gane será el dinero de la República.', pide: 'Nombre de la moneda', largo: { min: 3, max: 24 }, imagenes: 6, hasta: '2027-01-17T23:59:59+01:00' },
]
export const DESPUES = ['El lema del país', 'La televisión pública', 'El diario en papel', 'El periódico digital'] // los que vienen, sin orden decidido
export const PORQUE = { min: 0, max: 140 } // la explicación, que se puede dejar vacía

export const concurso = id => CONCURSOS.find(c => c.id === id)
// La que ha ganado, o la que va ganando. l: las candidaturas, que vienen por votos. Si ya está apuntada, sin el recuento; y si quien la presentó se ha ido, solo queda el texto
export const primera = (c, l = []) => { if (!c.gano) return l[0]?.votos ? l[0] : null; const { votos, ...x } = l.find(x => x.texto === c.gano) ?? {}; return { ...x, texto: c.gano } }
const dia = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
export const cierra = c => dia.format(new Date(c.hasta)).replace(',', '') // «domingo 17 de enero»
export const enFrase = c => c.titulo[0].toLowerCase() + c.titulo.slice(1) // «la moneda y los billetes»
// Qué le pasa a lo que se quiere presentar, o nada si vale
export const pegaEn = (c, texto) => pega(texto, c.largo)
// Cómo es el dinero ahora mismo: la candidatura que ha ganado o va primero, con su nombre y sus imágenes, o null. concursos: lo que contesta /api/concursos
export const dinero = (concursos = []) => primera(concurso('moneda'), concursos.find(x => x.id === 'moneda')?.candidaturas)
