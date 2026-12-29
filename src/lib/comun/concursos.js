// Los concursos, en orden. Para abrir uno, añádelo aquí: sus páginas salen solas, y sus bases, con bases.js
import { pega } from './textoDeIdea.js'

// id: con lo que se guardan las candidaturas y los votos, y su dirección, así que no se cambia. pide: qué se presenta. largo: cuántos caracteres puede tener. imagenes: cuántas se pueden poner. hasta: cuándo se cierra. reglas: las que solo tiene ese. pasos: lo que hay que hacer antes de presentarse. encargo: lo que tiene que saber además un agente de IA, si se le encarga. plantillas: las que se pueden bajar, que están en public/plantillas, en SVG y en PNG. gano: lo que ganó, tal cual se presentó. Se apunta al cerrarse, porque quien se va de la lista se lleva su voto y el recuento cambia
export const CONCURSOS = [
  { id: 'moneda', titulo: 'La moneda y los billetes', que: 'El país no tiene dinero. Falta decidir cómo se llama y cómo son sus monedas y sus billetes.', gana: 'La propuesta que gane será el dinero de la República.', pide: 'Nombre de la moneda', largo: { min: 3, max: 24 }, imagenes: 6, hasta: '2027-01-17T23:59:59+01:00',
    reglas: ['Si diseñas un billete, lleva anverso y reverso. El reverso es libre: pon lo que quieras.'],
    pasos: ['Piensa cómo se llama la moneda y qué dibujo lleva.', 'Diseña la moneda y un billete por las dos caras. Puedes usar las plantillas, encargárselo a un agente de IA o empezar en el taller de esta página, que no hace el reverso.', 'Si usas las plantillas, que no salga en tu diseño lo que va en azul: son guías.'],
    encargo: ['Haz al menos tres: la moneda, con sus dos caras en la misma imagen, el anverso de un billete y su reverso. Si caben más, haz otros valores.', 'El reverso del billete es libre: propón lo que mejor le vaya. Solo tiene que medir lo mismo que el anverso.', 'La cara de la moneda lleva un dibujo, y la cruz, cuánto vale. En la moneda y en el anverso del billete se tienen que leer «República del Simcluster» y el nombre de la moneda.', 'La moneda y el billete se tienen que parecer. Se verán en el móvil: letras grandes y pocos detalles.', 'El país mezcla la España de siempre con la tecnología. En su dinero pueden salir un botijo, un jamón, un armario de servidores o un pato de goma.'],
    plantillas: [{ id: 'moneda', titulo: 'La moneda', mide: [1600, 800], que: 'Las dos caras, cada una de 660 px de diámetro, con el centro en (420, 400) y en (1180, 400).' }, { id: 'billete-anverso', titulo: 'El anverso del billete', mide: [1600, 700], que: 'Ocupa toda la imagen, con el marco a 30 px del borde.' }, { id: 'billete-reverso', titulo: 'El reverso del billete', mide: [1600, 700], que: 'En blanco, para que pongas lo que quieras.' }] },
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
