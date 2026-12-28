// Los concursos, en orden. Para abrir uno, añádelo aquí: sus páginas salen solas
import { lee, pegaDiseno } from './disenos.js'
import { pega } from './textoDeIdea.js'

// id: con lo que se guardan las candidaturas y los votos, y su dirección, así que no se cambia. pide: qué se presenta. largo: cuántos caracteres puede tener. taller: no se escribe, se dibuja, y lo que se guarda es lo que explica disenos.js. hasta: cuándo se cierra. gano: lo que ganó, tal cual se presentó. Se apunta al cerrarse, porque quien se va de la lista se lleva su voto y el recuento cambia
export const CONCURSOS = [
  { id: 'moneda', titulo: 'El nombre de la moneda', que: 'El país no tiene moneda. Hay que ponerle nombre antes de imprimir nada.', gana: 'El que gane se graba en la moneda y se imprime en los billetes.', pide: 'Nombre de la moneda', largo: { min: 3, max: 24 }, hasta: '2027-01-10T23:59:59+01:00' },
  { id: 'diseno', titulo: 'El diseño de la moneda y los billetes', que: 'Se elige qué lleva la moneda y cómo es el billete.', gana: 'El que gane es el dinero del país, y quien lo haya hecho sale en el billete.', pide: 'Leyenda', taller: true, hasta: '2027-01-17T23:59:59+01:00' },
]
export const DESPUES = ['El lema del país', 'La televisión pública', 'El diario en papel', 'El periódico digital'] // los que vienen, sin orden decidido
export const PORQUE = { min: 0, max: 140 } // la explicación, que se puede dejar vacía

export const concurso = id => CONCURSOS.find(c => c.id === id)
// La que ha ganado, o la que va ganando. l: las candidaturas, que vienen por votos. Si ya está apuntada, sin el recuento; y si quien la presentó se ha ido, solo queda el texto
export const primera = (c, l = []) => { if (!c.gano) return l[0]?.votos ? l[0] : null; const { votos, ...x } = l.find(x => x.texto === c.gano) ?? {}; return { ...x, texto: c.gano } }
const dia = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
export const cierra = c => dia.format(new Date(c.hasta)).replace(',', '') // «domingo 10 de enero»
export const enFrase = c => c.titulo[0].toLowerCase() + c.titulo.slice(1) // «el nombre de la moneda»
// Lo que se enseña de una candidatura cuando solo cabe un texto: de un diseño, su leyenda
export const comoSeLlama = (c, texto) => c?.taller ? lee(texto)?.leyenda ?? 'Un diseño' : texto
// Qué le pasa a lo que se quiere presentar, o nada si vale
export const pegaEn = (c, texto) => c.taller ? pegaDiseno(texto) : pega(texto, c.largo)
// Cómo es el dinero ahora mismo: el nombre y el diseño que han ganado o van primero. concursos: lo que contesta /api/concursos. de: quién ha hecho el diseño. Mientras no haya ninguno se enseña uno de muestra
const MUESTRA = lee('columnas-oro-redonda-25-verde-404-9-3-4 Plus ultrathink')
export function dinero(concursos = []) { const [nombre, de] = ['moneda', 'diseno'].map(id => primera(concurso(id), concursos.find(x => x.id === id)?.candidaturas)); return { nombre: nombre?.texto ?? '', d: lee(de?.texto) ?? MUESTRA, de } }
