// Lo que enseñan X y Google de la página de un concurso, y del enlace de quien pide el voto
import { cierra, enFrase, plazo, queEspera, rutaDe } from '../comun/concursos.js'
import { cabeza } from './cabeza.js'
import { abierto } from './concursos.js'

// La fecha va en la dirección de la imagen, para que X no enseñe la vieja
const imagen = (c, x) => `/concursos/papeleta.png?de=${c.id}${x ? `&candidatura=${x.id}` : ''}&v=${(c.espera ? c.desde : c.hasta).slice(0, 10)}`

// Con su papeleta, mientras no se cierra
export function cabezaDelConcurso(c) {
  const si = abierto(c)
  return cabeza({
    ruta: `/concursos/${c.id}`,
    titulo: `${c.titulo} · República del Simcluster`,
    dice: `${c.que} ${c.gana} ${c.espera ? queEspera(c) : si ? `Se vota ${plazo(c)}.` : `Se cerró el ${cierra(c)}.`}`,
    enX: `${c.titulo}: ${si ? `${c.espera ? 'se vota' : 'vota'} ${plazo(c)}` : `se cerró el ${cierra(c)}`}`,
    ...(si && { imagen: { url: imagen(c), alt: `Una papeleta: vota ${enFrase(c)} ${plazo(c)}.` } }),
  })
}

// Con el diseño de quien pide el voto. No dice quién es, ni cuántos votos lleva, ni quién ha votado. x: la candidatura, como la da laDeX
export const cabezaDeCandidatura = (c, x) => ({
  ...cabeza({
    ruta: rutaDe(c, x),
    titulo: `«${x.texto}» · ${c.titulo} · República del Simcluster`,
    dice: `${c.espera ? queEspera(c) : `Se vota ${plazo(c)}.`} ${c.gana}`,
    enX: `Vota «${x.texto}» para ${enFrase(c)}`,
    imagen: { url: imagen(c, x), alt: `La papeleta de «${x.texto}»${x.imagenes.length ? ', con su diseño' : ''}. Se vota ${plazo(c)}.` },
  }), robots: { index: false }, // si se retira, que no se quede en Google
})
