// Los concursos, en orden. Para abrir uno, añádelo aquí: sus páginas salen solas
// id: con lo que se guardan las candidaturas y los votos, y su dirección, así que no se cambia. pide: qué se presenta. largo: cuántos caracteres puede tener. hasta: cuándo se cierra. gano: lo que ganó, tal cual se presentó. Se apunta al cerrarse, porque quien se va de la lista se lleva su voto y el recuento cambia
export const CONCURSOS = [
  { id: 'moneda', titulo: 'El nombre de la moneda', que: 'El país no tiene moneda. Hay que ponerle nombre antes de imprimir nada.', gana: 'El que gane va en los billetes, que se diseñan en otro concurso.', pide: 'Nombre de la moneda', largo: { min: 3, max: 24 }, hasta: '2027-01-10T23:59:59+01:00' },
  { id: 'lema', titulo: 'El lema del país', que: 'Una frase corta, de las que caben debajo de un escudo.', gana: 'El que gane va en la portada y en los DNIA.', pide: 'Lema', largo: { min: 5, max: 60 }, hasta: '2027-01-17T23:59:59+01:00' },
]
export const DESPUES = ['Los billetes', 'La televisión pública', 'El diario en papel', 'El periódico digital'] // los que vienen, sin orden decidido
export const PORQUE = { min: 0, max: 140 } // la explicación, que se puede dejar vacía

export const concurso = id => CONCURSOS.find(c => c.id === id)
// La que ha ganado, o la que va ganando. l: las candidaturas, que vienen por votos. Si ya está apuntada, sin el recuento; y si quien la presentó se ha ido, solo queda el texto
export const primera = (c, l = []) => { if (!c.gano) return l[0]?.votos ? l[0] : null; const { votos, ...x } = l.find(x => x.texto === c.gano) ?? {}; return { ...x, texto: c.gano } }
const dia = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
export const cierra = c => dia.format(new Date(c.hasta)).replace(',', '') // «domingo 10 de enero»
