// Los concursos, en orden. Para abrir uno, añádelo aquí: sus páginas salen solas, y sus bases, con bases.js
import { limpia, llano, pega } from './textoDeIdea.js'
import { WEB } from './web.js'

// id: con lo que se guardan las candidaturas y los votos, y su dirección, así que no se cambia. pide: qué se presenta. largo: cuántos caracteres puede tener. imagenes: cuántas se pueden poner; sin ella, el concurso es de solo texto. caras: las que hay que poner siempre, en ese orden. desde: cuándo se empieza a votar, si todavía no se puede. aplazado: que ya se votaba y se ha parado hasta esa fecha. hasta: cuándo se cierra, mientras no se cambie desde /administracion. reglas: las que solo tiene ese. pasos: lo que hay que hacer antes de presentarse. encargo: lo que tiene que saber además un agente de IA, si se le encarga. fuente: de dónde sale lo que se va a cambiar, con su enlace. plantillas: las que se pueden bajar, que están en public/plantillas, en SVG y en PNG. Lo que ganó no va aquí: se apunta en /administracion al cerrarse, porque quien se va de la lista se lleva su voto y el recuento cambia
// El primero tiene que ser el de la moneda. En la web no salen en este orden, sino en el de enOrden
export const CONCURSOS = [
  { id: 'moneda', titulo: 'La moneda y los billetes', que: 'El país no tiene dinero. Falta decidir cómo se llama y cómo son sus monedas y sus billetes.', gana: 'La propuesta que gane será el dinero de la República.', pide: 'Nombre de la moneda', largo: { min: 3, max: 24 }, imagenes: 6, desde: '2027-01-18T00:00:00+01:00', aplazado: true, hasta: '2027-02-07T23:59:59+01:00',
    explica: 'Por qué, y cuánto vale en euros',
    reglas: ['Los billetes van en serie: ocho, cada uno de una cantidad distinta. Ponlos juntos en la misma imagen.', 'Cada billete lleva anverso y reverso. En el anverso van el escudo de la República, el nombre de la moneda y cuánto vale. El reverso es libre: pon lo que quieras.', 'Si quieres, di en el porqué cuánto vale tu moneda en euros al empezar. Por ejemplo: «1 muestra = 2 €».'],
    pasos: ['Piensa cómo se llama la moneda y qué dibujo lleva.', 'Diseña la moneda y los ocho billetes, por las dos caras. Puedes usar las plantillas, encargárselo a un agente de IA o dibujarlos en el taller de esta página.', 'Junta los ocho anversos en una imagen y los ocho reversos en otra, como en el ejemplo. El taller ya te los da así.', 'Si usas las plantillas, que no salga en tu diseño lo que va en azul: son guías.'],
    encargo: ['Haz tres: la moneda, con sus dos caras en la misma imagen; los ocho billetes por el anverso, y los mismos ocho por el reverso. Los billetes, en dos columnas y cuatro filas. Si quiero más, haz alguno en grande.', 'Cada billete es de una cantidad distinta. Propón las ocho.', 'En el anverso de los ocho va el escudo de la República, que está en las plantillas. No lo cambies por otro: solo puedes cambiarle los colores.', 'El reverso de los billetes es libre: propón lo que mejor le vaya. Solo tiene que medir lo mismo que el anverso.', 'Pregúntame si quiero que la moneda tenga un valor en euros al empezar. Si quiero, ponlo en el porqué.', 'La cara de la moneda lleva un dibujo, y la cruz, cuánto vale. En la moneda y en el anverso de los billetes se tienen que leer «República del Simcluster» y el nombre de la moneda.', 'La moneda y los billetes se tienen que parecer. Se verán en el móvil: letras grandes y pocos detalles.', 'El país mezcla la España de siempre con la tecnología. En su dinero pueden salir un botijo, un jamón, un armario de servidores o un pato de goma.'],
    plantillas: [{ id: 'moneda', titulo: 'La moneda', mide: [1600, 800], que: 'Las dos caras, cada una de 660 px de diámetro, con el centro en (420, 400) y en (1180, 400).' }, { id: 'billete-anverso', titulo: 'El anverso del billete', mide: [1600, 700], que: 'Ocupa toda la imagen, con el marco a 30 px del borde.' }, { id: 'billete-reverso', titulo: 'El reverso del billete', mide: [1600, 700], que: 'En blanco, para que pongas lo que quieras.' }, { id: 'escudo', titulo: 'El escudo de la República', mide: [800, 800], que: 'Va en el anverso de los ocho billetes. No lleva guías ni fondo.' }],
    ejemplo: [{ id: 'serie-anverso', titulo: 'Los anversos', mide: [1600, 1434] }, { id: 'serie-reverso', titulo: 'Los reversos', mide: [1600, 1434] }] },
  { id: 'dnia', titulo: 'El diseño del DNIA', que: 'El DNIA salió del DNI open source de @alvarombt. Cómo es el de este país lo decide su gente.', gana: 'El diseño que gane será el DNIA de todo el mundo.', pide: 'Nombre del diseño', largo: { min: 3, max: 40 }, imagenes: 3, caras: ['anverso', 'reverso'], desde: '2027-01-04T00:00:00+01:00', hasta: '2027-01-17T23:59:59+01:00',
    explica: 'Por qué es así', fuente: { dice: 'Ver el DNI open source de @alvarombt', url: 'https://x.com/alvarombt/status/2135344853630259272' },
    reglas: ['Cada cara va en una imagen de 1600 × 1000 px.', 'En el anverso van el nombre del país, la bandera o el escudo, la foto, la arroba, el número, el cargo, la provincia y hasta cuándo vale. Dónde va cada cosa lo decides tú. El reverso es libre: pon lo que quieras.', 'Es de un país inventado: no copies el DNI de España ni otro documento de verdad, y no pongas datos personales tuyos ni de nadie. Para la muestra vale una persona inventada.', 'El que gane se programa en la web, que es de código abierto. Puede cambiar un poco para que quepan los datos de todo el mundo.'],
    pasos: ['Piensa cómo sería el carné de este país.', 'Diséñalo por las dos caras, con las plantillas, a tu manera o con un agente de IA. Rellénalo con una persona inventada.', 'Si usas las plantillas, que no salga en tu diseño lo que va en azul: son guías.'],
    encargo: ['La primera es el anverso, y la segunda, el reverso. Las dos, de 1600 × 1000 px y con las esquinas redondeadas.', 'En el anverso van «República del Simcluster», «DNIA», la bandera o el escudo, la foto, la arroba, el número, el cargo, la provincia y «Válido hasta: Que se caiga producción».', 'El reverso es libre: propón lo que mejor le vaya. Si lleva datos de la persona, que sean los del anverso, porque la web no tiene otros.', 'Rellénalo con alguien que no existe: @ana, número 000000000T, Notaria de Cafés Pendientes, de RAMdrid. La foto, una figura y no una cara de verdad.', 'Los datos cambian con cada persona: la arroba puede tener 15 letras, y el cargo, ocupar dos líneas. Enséñame también cómo queda con los más largos.', 'Al entrar con X se le estampa un sello al anverso. Déjale sitio.', 'Si gana, habrá que dibujarlo con código para cada persona. Mejor formas, tramas y letras que fotos de fondo.', 'Se ve sobre todo en el móvil y en X: lo importante, grande.', 'No puede parecerse al DNI de España ni a otro documento de verdad. El país mezcla la España de siempre con la tecnología.'],
    plantillas: [{ id: 'dnia-anverso', titulo: 'El anverso del DNIA', mide: [1600, 1000], que: 'Las guías dicen dónde va ahora cada dato. Se pueden cambiar de sitio.' }, { id: 'dnia-reverso', titulo: 'El reverso del DNIA', mide: [1600, 1000], que: 'En blanco, para que pongas lo que quieras.' }, { id: 'escudo', titulo: 'El escudo de la República', mide: [800, 800], que: 'No lleva guías ni fondo.' }],
    ejemplo: [{ id: 'dnia-de-ahora', titulo: 'El DNIA de ahora, que no tiene reverso', mide: [1600, 1000] }] },
]
// Cuántos días faltan, contando el de hoy. ahora: solo lo sabe el navegador, así que se pide cuando ya se está en él
export const quedan = (t, ahora = Date.now()) => Math.max(0, Math.ceil((new Date(t) - ahora) / 864e5))
export const DESPUES = ['El lema del país', 'La televisión pública', 'El diario en papel', 'El periódico digital'] // los que hemos pensado nosotros. Cualquiera los puede pedir, y entonces se firman

// Pedir un concurso es proponer una idea de la etapa «concursos», con estas palabras delante para que se entienda también en /ideas y en el panel
const DELANTE = 'Un concurso para '
export const PIDE = { min: 3, max: 80 } // lo que va detrás
export const loQueFalta = t => limpia(t).replace(/^un concurso (para|de|sobre) /i, '')
export const peticion = t => DELANTE + loQueFalta(t).replace(/^(El|La|Los|Las|Un|Una) /, x => x.toLowerCase()) // «Un concurso para el himno»
export const esPeticion = i => i.etapa === 'concursos' && i.texto.startsWith(DELANTE) // en esa etapa también hay ideas para los que ya están abiertos
// Lo que se enseña de una en /concursos: «El himno»
export const loPedido = texto => { const t = texto.slice(DELANTE.length); return t[0].toUpperCase() + t.slice(1) }
// Los que se piden. Van por firmas y, si empatan, primero lo que se pidió antes, y lo que hemos pensado y no ha pedido nadie. ideas: lo que contesta /api/ideas
export function pedidos(ideas) {
  const l = ideas.filter(esPeticion).sort((x, y) => y.firmas - x.firmas || (x.t < y.t ? -1 : 1)), hay = new Set(l.map(i => llano(i.texto)))
  return { l, libres: DESPUES.filter(d => !hay.has(llano(peticion(d)))) }
}
export const PORQUE = { min: 0, max: 140 } // la explicación, que se puede dejar vacía

// l: lo que contesta /api/concursos, o lo que hay en la base. De ahí salen la fecha buena, espera, si todavía no se vota, y, si está apuntado, gano: el nombre de lo que ganó, tal cual se presentó
// Lo que se cambió en /administracion antes de aplazarlo ya no vale: si no, se cerraría sin haber vuelto
export const concurso = (id, l) => { const c = CONCURSOS.find(c => c.id === id), de = c && l?.find(x => x.id === id); return !de || c.desde && new Date(de.hasta) < new Date(c.desde) ? c : { ...c, hasta: de.hasta ?? c.hasta, espera: de.espera, gano: de.gano } }
// Si se puede presentar algo, y retirarlo, mientras no se vota. En los que todavía no han empezado, no
export const sePresenta = c => !c.espera || !!c.aplazado
// La que ha ganado, o la que va ganando. l: las candidaturas, que vienen por votos. Si ya está apuntada, sin el recuento; y si quien la presentó se ha ido, solo queda el texto
export const primera = (c, l = []) => { if (!c.gano) return l[0]?.votos ? l[0] : null; const { votos, ...x } = l.find(x => x.texto === c.gano) ?? {}; return { ...x, texto: c.gano } }
// Los que se pueden votar van delante, y de esos, primero el que se cierra antes. Luego los que esperan, y al final los cerrados, del último al primero. l: con hasta y, si se saben, abierto y espera
const turno = c => c.abierto === false ? 2 : c.espera ? 1 : 0
export const enOrden = l => l.toSorted((x, y) => turno(x) - turno(y) || (new Date(x.hasta) - new Date(y.hasta)) * (x.abierto === false ? -1 : 1))
const dia = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
export const cierra = c => dia.format(new Date(c.hasta)).replace(',', '') // «domingo 17 de enero»
export const abre = c => cierra({ hasta: c.desde })
export const plazo = c => c.espera ? `desde el ${abre(c)}` : `hasta el ${cierra(c)}` // va detrás de «se vota»
export const cuandoSeVota = c => `${c.aplazado ? 'Se vuelve a votar' : 'Empieza'} el ${abre(c)}.`
export const queEspera = c => `${c.aplazado ? 'Aplazado. ' : ''}${cuandoSeVota(c)}` // donde no está el tampón, que ya lo dice
export const enFrase = c => c.titulo[0].toLowerCase() + c.titulo.slice(1) // «la moneda y los billetes»
// La página del concurso, abierta por esa candidatura. X no manda lo que va detrás de una #, así que va en la dirección: por ella se sabe qué diseño enseñar
export const rutaDe = (c, x) => `/concursos/${c.id}/${x.id}`
// El tuit con el que alguien pide el voto para lo suyo. No menciona a nadie: lo mandaría cada cual, y a quien saliera le llegaría uno por candidatura
export const pideElVoto = (c, x) => `https://x.com/intent/post?${new URLSearchParams({ text: `Me presento al concurso de la República del Simcluster para elegir ${enFrase(c)}:\n\n«${x.texto}»\n\nSe vota ${plazo(c)}: ${WEB}${rutaDe(c, x)}` })}`
// El mismo enlace, cuando lo cuenta otra persona. X enseña entonces la papeleta sin marcar: con la de siempre, que pide el voto, parecería el de quien lo publica
export const rutaAjena = (c, x) => `${rutaDe(c, x)}?ajena`
// El tuit con el que alguien enseña una candidatura que no es la suya. Es el mismo haya votado o no y a quien haya votado, porque el voto es secreto. Tampoco menciona a nadie
export const laEnsena = (c, x) => `https://x.com/intent/post?${new URLSearchParams({ text: `En la República del Simcluster hay concurso para elegir ${enFrase(c)}, y una de las candidaturas es esta:\n\n«${x.texto}»\n\nEl voto es secreto, pero mirar se puede. Se vota ${plazo(c)}: ${WEB}${rutaAjena(c, x)}` })}`
// Qué le pasa a lo que se quiere presentar, o nada si vale
export const pegaEn = (c, texto) => pega(texto, c.largo)
// Cómo se llama a lo que se presenta en una frase: «El nombre», «Ese texto»
// Las caras que faltan cuando ya hay n imágenes: «el anverso y el reverso», «el reverso» o nada
export const queFalta = (c, n = 0) => (c.caras ?? []).slice(n).map(x => `el ${x}`).join(' y ')
export const loQuePide = c => c.pide.startsWith('Nombre') ? 'nombre' : 'texto'
// Las imágenes que se van a presentar. Las del taller llevan en nombre el que tienen impreso, y las subidas no lo llevan
export const conOtroNombre = (l, nombre) => l.some(i => i.nombre && i.nombre !== nombre)
// Los dibujos nuevos van donde estaban los de antes, porque la primera imagen es la que se ve como dinero en toda la web. Si no caben todos, las subidas se quedan
export const cambiaDibujos = (l, hechas, max) => { const subidas = l.filter(i => !i.nombre), n = l.findIndex(i => i.nombre); return subidas.toSpliced(n < 0 ? subidas.length : n, 0, ...hechas.slice(0, max - subidas.length)) }
// Si va de dinero. Solo ahí se ofrece el taller, y solo ahí lo que no lleva imágenes se enseña como una moneda
export const esDinero = c => c.id === 'moneda'
// Cómo es el dinero ahora mismo: la candidatura que ha ganado o va primero, con su nombre y sus imágenes, o null. concursos: lo que contesta /api/concursos
export const dinero = (concursos = []) => primera(concurso(CONCURSOS.find(esDinero).id, concursos), concursos.find(esDinero)?.candidaturas)
