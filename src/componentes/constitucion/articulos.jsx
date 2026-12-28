import Link from 'next/link'

// La Constitución, artículo a artículo. concurso: en vez de texto tiene un hueco, que se rellena con lo que gane, y vota es lo que pone en su botón. falta: lo que hay que esperar para escribirlo. anexo: lo que va pegado en la hoja de al lado, de anexos.jsx
export const ARTICULOS = [
  { n: 'I', de: 'De la gente', dice: 'Es de la República quien entra con X y dice en qué provincia vive. Puede irse cuando quiera, y se borra todo lo suyo.', anexo: 'fotos' },
  { n: 'II', de: 'De los cargos', dice: 'Cada persona tiene un cargo sacado de sus propios tuits. No hay dos iguales y ninguno está pagado.', anexo: 'cargos' },
  { n: 'III', de: 'Del DNIA', dice: 'El DNIA acredita a su titular ante nadie. Vale hasta que se caiga producción.', anexo: 'dnia' },
  { n: 'IV', de: 'Del territorio', dice: <>La República tiene 52 provincias. Son las de siempre, con otro nombre, y están en <Link href="/mapa">el mapa</Link>.</>, anexo: 'mapa' },
  { n: 'V', de: 'De la bandera', dice: 'La bandera tiene dos franjas. La de arriba es roja y quita; la de abajo es verde y añade.', anexo: 'tela' },
  { n: 'VI', de: 'De la moneda', concurso: 'moneda', vota: 'Votar el nombre', dice: 'La moneda de la República es', anexo: 'moneda' },
  { n: 'VII', de: 'Del dinero', concurso: 'diseno', vota: 'Votar el diseño', dice: 'En las monedas y en los billetes pone', anexo: 'billete' },
  { n: 'VIII', de: 'Del lema', falta: 'El lema del país saldrá a concurso.', anexo: 'lema' },
  { n: 'IX', de: 'De los medios', falta: 'La televisión pública, el diario en papel y el periódico digital también saldrán a concurso.', anexo: 'prensa' },
  { n: 'X', de: 'Del Gobierno', falta: <>Primero se eligen diputados. Después, presidencia y ministerios. Cómo se hace <Link href="/hoja-de-ruta">está por decidir</Link>.</>, anexo: 'gobierno' },
  { n: 'XI', de: 'De la reforma', dice: <>Quien quiera cambiar algo lo propone en <Link href="/ideas">Ideas</Link>, y quien esté de acuerdo lo firma.</>, anexo: 'enmienda' },
]
