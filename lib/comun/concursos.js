// Los concursos, en orden. Para abrir uno, añádelo aquí: sus páginas salen solas
// id: con lo que se guardan las candidaturas y los votos, y su dirección, así que no se cambia. pide: qué se presenta. largo: cuántos caracteres puede tener. hasta: cuándo se cierra
export const CONCURSOS = [
  { id: 'moneda', titulo: 'El nombre de la moneda', que: 'El país no tiene moneda. Hay que ponerle nombre antes de imprimir nada.', gana: 'El que gane va en los billetes, que se diseñan en otro concurso.', pide: 'Nombre de la moneda', largo: { min: 3, max: 24 }, hasta: '2027-01-10T23:59:59+01:00' },
  { id: 'lema', titulo: 'El lema del país', que: 'Una frase corta, de las que caben debajo de un escudo.', gana: 'El que gane va en la portada y en los DNIA.', pide: 'Lema', largo: { min: 5, max: 60 }, hasta: '2027-01-17T23:59:59+01:00' },
]
export const DESPUES = ['Los billetes', 'La televisión pública', 'El diario en papel', 'El periódico digital'] // los que vienen, sin orden decidido
export const PORQUE = { min: 0, max: 140 } // la explicación, que se puede dejar vacía

export const concurso = id => CONCURSOS.find(c => c.id === id)
const dia = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
export const cierra = c => dia.format(new Date(c.hasta)).replace(',', '') // «domingo 10 de enero»
