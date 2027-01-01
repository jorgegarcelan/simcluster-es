import Link from 'next/link'

// Lo que dice cada artículo, por su id. Cuáles hay, en qué orden y en qué título están lo dice src/lib/comun/constitucion.js
// dice: sus apartados. El que va en { falta } está por escribir y sale a lápiz. concurso: en vez de apartados tiene un hueco, que se rellena con lo que gane, y vota es lo que pone en su botón. anexo: lo que va pegado en la hoja de al lado, de anexos.jsx y de dibujos.jsx
export const TEXTOS = {
  estado: { anexo: 'registro', dice: [
    'La República del Simcluster se constituye en un Estado ficticio y de código abierto, que propugna como valores superiores la libertad, la igualdad, el pluralismo de frameworks y que compile.',
    'La soberanía reside en la gente, de la que emanan los commits del Estado.',
    'La forma política de la República es la beta permanente.',
  ] },
  lengua: { anexo: 'diccionario', dice: [
    'El castellano es la lengua oficial del Estado. Toda persona tiene el deber de conocerlo y el derecho a meterle palabras en inglés.',
    'Las demás lenguas serán también oficiales, incluidas las de programación.',
    'El spanglish es un patrimonio cultural que será objeto de especial respeto y protección.',
  ] },
  bandera: { anexo: 'tela', dice: [
    'La bandera de la República viene de un diff de git, que enseña en rojo la línea que se quita y en verde la que entra en su sitio.',
    'Está formada por dos franjas horizontales, roja y verde, de igual anchura. La roja lleva un menos, y quita. La verde lleva un más, y añade.',
    'Ondeará en los edificios públicos en cuanto los haya.',
  ] },
  escudo: { anexo: 'blason', dice: [
    'El escudo de la República lleva en su campo un cluster de siete nodos, todos enlazados.',
    'Al timbre, corona mural, que es de ciudad y no de rey.',
    'Lo sostienen dos llaves de programar, donde otros ponen columnas.',
  ] },
  marca: { anexo: 'tintas', dice: [
    <>Son marca de la República su nombre, su bandera, su escudo, sus colores y la letra Buril, como constan en <Link href="/marca">su página</Link>.</>,
    'Toda persona podrá usarlos sin pedir permiso, siempre que no los estire.',
    'Quien los use no se hará pasar por un Gobierno de verdad.',
  ] },
  capital: { anexo: 'postal', dice: [
    'La capital del Estado es localhost.',
    'Toda persona tiene la suya, y en la suya funciona.',
  ] },

  nacionalidad: { anexo: 'fotos', dice: [
    'La nacionalidad se adquiere entrando con X. No se exigirá un mínimo de seguidores.',
    'Toda persona es libre de irse cuando quiera. Al hacerlo se borrarán sus ideas, sus firmas, su candidatura y su voto.',
  ] },
  igualdad: { anexo: 'balanza', dice: [
    'Todas las personas son iguales ante el linter, sin que pueda prevalecer discriminación alguna por razón de framework, editor, sistema operativo o cualquier otra condición o circunstancia personal o social.',
    'Los poderes públicos protegerán a quien indente con tabuladores.',
  ] },
  cargos: { anexo: 'cargos', dice: [
    'Toda persona tiene derecho a un cargo, que se sacará de sus propios tuits.',
    'No habrá dos cargos iguales.',
    'En ningún caso un cargo será remunerado.',
  ] },
  dnia: { anexo: 'dnia', dice: [
    'El DNIA acredita la identidad de su titular ante nadie.',
    'Tendrá validez hasta que se caiga producción.',
  ] },
  diseno: { anexo: 'diseno', concurso: 'dnia', vota: 'Ver los diseños y votar', dice: 'El DNIA de la República lleva el diseño' },
  contexto: { anexo: 'plano', dice: [
    'Todas las personas tienen derecho a disfrutar de una ventana de contexto digna y adecuada.',
    'Los poderes públicos harán efectivo este derecho regulando el uso de los tokens de acuerdo con el interés general, para impedir la especulación.',
  ] },
  descanso: { anexo: 'calendario', dice: [
    'Nadie podrá ser obligado a desplegar en viernes.',
    'El ejercicio de este derecho no tendrá que justificarse en la daily.',
  ] },
  secreto: { anexo: 'sobre', dice: [
    'El voto es libre, igual, directo y secreto. De cada concurso se hará público solo el recuento.',
    'De la cuenta de X con la que se entra se guardarán la arroba, la foto y su número, que no cambia aunque se cambie de arroba.',
  ] },

  territorio: { anexo: 'mapa', dice: [
    <>El Estado se organiza territorialmente en 52 provincias, que son las de siempre con otro nombre. Sus límites son los que constan en <Link href="/mapa">el mapa</Link>.</>,
    'Toda persona podrá elegir la suya, y cambiar de provincia sin hacer mudanza.',
  ] },

  moneda: { anexo: 'moneda', concurso: 'moneda', vota: 'Ver las propuestas y votar', dice: 'La unidad monetaria de la República es' },

  lema: { anexo: 'lema', dice: [{ falta: 'El lema de la República será el que gane su concurso, que está por convocar.' }] },
  medios: { anexo: 'prensa', dice: [{ falta: 'Se reconoce el derecho a tener una televisión pública, un diario en papel y un periódico digital. Saldrán a concurso.' }] },
  gobierno: { anexo: 'gobierno', dice: [
    { falta: 'Se elegirán primero los diputados y, después, la presidencia y los ministerios.' },
    { falta: <>Una ley dirá cómo. Está <Link href="/hoja-de-ruta">por decidir</Link>.</> },
  ] },

  enmiendas: { anexo: 'enmiendas', dice: [
    'Toda persona que haya entrado con X podrá presentar enmiendas a esta Constitución, para reformar un artículo o para añadir otro.',
    <>Las enmiendas se presentarán en <Link href="/ideas?etapa=enmiendas">Ideas</Link> y se apoyarán con la firma.</>,
    { falta: 'Para aprobar una harán falta tantas firmas como diga una enmienda.' },
  ] },
  intocable: { anexo: 'letra', dice: [
    'No podrá iniciarse la reforma de la bandera, del escudo, del mapa ni de la letra de los titulares.',
  ] },
}

export const estaPorEscribir = x => Array.isArray(x.dice) && x.dice.every(d => d.falta)

export const DISPOSICIONES = [
  ['Disposición adicional', 'Los errores de esta Constitución se considerarán funcionalidades hasta que alguien abra una incidencia.'],
  ['Disposición transitoria', 'Mientras no haya Gobierno, mandará quien tenga permisos de escritura.'],
  ['Disposición derogatoria', 'Queda derogado todo el código que se dejó comentado por si acaso.'],
  ['Disposición final', 'Esta Constitución entrará en vigor el mismo día en que pase las pruebas.'],
]
