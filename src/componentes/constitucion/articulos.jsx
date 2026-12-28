import Link from 'next/link'

// La Constitución, artículo a artículo. concurso: en vez de texto tiene un hueco, que se rellena con lo que gane, y vota es lo que pone en su botón. falta: lo que hay que esperar para escribirlo
export const ARTICULOS = [
  { n: 'I', de: 'De la gente', dice: 'Es de la República quien entra con X y dice en qué provincia vive. Puede irse cuando quiera, y se borra todo lo suyo.' },
  { n: 'II', de: 'De los cargos', dice: 'Cada persona tiene un cargo sacado de sus propios tuits. No hay dos iguales y ninguno está pagado.' },
  { n: 'III', de: 'Del DNIA', dice: 'El DNIA acredita a su titular ante nadie. Vale hasta que se caiga producción.' },
  { n: 'IV', de: 'Del territorio', dice: <>La República tiene 52 provincias. Son las de siempre, con otro nombre, y están en <Link href="/mapa">el mapa</Link>.</> },
  { n: 'V', de: 'De la bandera', dice: 'La bandera tiene dos franjas. La de arriba es roja y quita; la de abajo es verde y añade.' },
  { n: 'VI', de: 'De la moneda', concurso: 'moneda', vota: 'Votar la moneda', dice: 'La moneda de la República es' },
  { n: 'VII', de: 'Del lema', concurso: 'lema', vota: 'Votar el lema', dice: 'El lema de la República es' },
  { n: 'VIII', de: 'De los billetes', falta: 'Sale a concurso cuando la moneda tenga nombre.' },
  { n: 'IX', de: 'De los medios', falta: 'La televisión pública, el diario en papel y el periódico digital también saldrán a concurso.' },
  { n: 'X', de: 'Del Gobierno', falta: <>Primero se eligen diputados. Después, presidencia y ministerios. Cómo se hace <Link href="/hoja-de-ruta">está por decidir</Link>.</> },
  { n: 'XI', de: 'De la reforma', dice: <>Quien quiera cambiar algo lo propone en <Link href="/ideas">Ideas</Link>, y quien esté de acuerdo lo firma.</> },
]
