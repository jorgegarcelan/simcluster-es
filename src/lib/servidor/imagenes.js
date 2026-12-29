// Las imágenes de los concursos: abrirlas, revisarlas, guardarlas y borrarlas. Están en el mismo almacén privado que las fotos
import { randomBytes } from 'node:crypto'
import { del, get, put } from '@vercel/blob'
import { LADO, PESO, vale } from '../comun/imagenes.js'

const fichero = nombre => `disenos/${nombre}`, espera = ms => ({ abortSignal: AbortSignal.timeout(ms) })

// Lo que dice que mide un JPEG, sin abrirlo: uno pequeño puede ocupar muchísimo al abrirse
function mide(b) {
  if (b.length < 4 || b.readUInt16BE(0) !== 0xffd8) return null
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null
    const que = b[i + 1]; if (que === 0xff) { i++; continue }
    if (que < 0xc0 || que >= 0xd0 && que <= 0xd9) return null // estas no dicen lo que ocupan, y antes de la medida no pintan nada: con ellas se puede mentir
    if (que >= 0xc0 && que <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(que)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]
    i += 2 + b.readUInt16BE(i + 2)
  }
  return null
}
// Se dibuja y se vuelve a guardar. Así solo pasa lo que es una imagen, y se queda fuera lo que llevara escrito dentro, como el sitio donde se hizo la foto
async function abre(texto) {
  if (typeof texto !== 'string' || texto.length > PESO * 1.4) return null
  const b = Buffer.from(texto, 'base64'), [w, h] = mide(b) ?? []; if (b.length > PESO || !w || !h || Math.max(w, h) > LADO || Math.min(w, h) < 40) return null
  const { createCanvas, loadImage } = await import('@napi-rs/canvas') // aquí y no arriba: pesa, y solo hace falta al presentarse
  try { const cv = createCanvas(w, h); cv.getContext('2d').drawImage(await loadImage(b), 0, 0, w, h); return { nombre: `${randomBytes(12).toString('hex')}-${w}x${h}`, b: await cv.encode('jpeg', 88) } } catch { return null }
}
// La misma IA externa que da los cargos dice si se puede enseñar: ni sexo ni violencia. Si no contesta, no se publica
async function sePuede({ b }) {
  const r = await fetch('https://api.openai.com/v1/moderations', { method: 'POST', signal: AbortSignal.timeout(15_000), headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'omni-moderation-latest', input: [{ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b.toString('base64')}` } }] }) })
  const [dice] = r.ok ? (await r.json()).results ?? [] : []; if (typeof dice?.flagged !== 'boolean') throw new Error(`No se han podido revisar las imágenes: ${r.status}`)
  return !dice.flagged
}

// textos: cada imagen en base64. Devuelve { imagenes } o, si alguna no vale, { mal }
export async function guarda(textos) {
  const l = await Promise.all(textos.map(abre)); if (l.includes(null)) return { mal: 'Una de las imágenes no se puede abrir. Quítala o prueba con otra.' }
  if ((await Promise.all(l.map(sePuede))).includes(false)) return { mal: 'Una de las imágenes no se puede publicar: no pasa la revisión.' }
  const imagenes = l.map(x => x.nombre)
  try { await Promise.all(l.map(x => put(fichero(x.nombre), x.b, { access: 'private', contentType: 'image/jpeg', addRandomSuffix: false, ...espera(15_000) }))) } catch (e) { await tira(imagenes); throw e }
  return { imagenes }
}
export const ficheros = imagenes => imagenes.map(fichero)
export const borra = async imagenes => { if (imagenes.length) await del(ficheros(imagenes), espera(5000)) }
// Las que no han llegado a publicarse. Si no se puede, se quedan en el almacén, donde nadie las ve
export const tira = imagenes => borra(imagenes).catch(e => console.error('Imágenes sin borrar:', e.message))
export async function lee(nombre) {
  if (!vale(nombre)) return null
  const f = await get(fichero(nombre), { access: 'private', ...espera(8000) }); return f && f.stream
}
