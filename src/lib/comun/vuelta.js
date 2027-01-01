// A dónde se vuelve después de entrar con X: a la idea o a la candidatura desde la que se iba, para firmarla o votarla, o a la toma de posesión, para acabarla. Solo valen estas páginas: con cualquier dirección, un enlace a esta web podría acabar en otra
import { CONCURSOS } from './concursos.js'

const VALEN = new RegExp(`^/(?:ideas|concursos/(?:${CONCURSOS.map(c => c.id).join('|')}))(?:/[0-9a-f]{12})?$|^/jura$`)
export const seVuelve = ruta => typeof ruta === 'string' && VALEN.test(ruta)
// El enlace de «Entrar con X» en esa página. En las demás es el de siempre, que acaba en la portada
export const entraDesde = ruta => seVuelve(ruta) ? `/api/x?de=${ruta}` : '/api/x'
