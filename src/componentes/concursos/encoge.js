import { LADO, PESO } from '../../lib/comun/imagenes.js'

const aBlob = (cv, calidad) => new Promise(r => cv.toBlob(r, 'image/jpeg', calidad))
const aTexto = b => new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = no; l.readAsDataURL(b) })
// Un lienzo o una foto como se puede presentar: en JPEG, y con menos calidad o más pequeña hasta que pese lo justo. Lo transparente queda en blanco. crece: si se puede agrandar sin que pierda. Devuelve { url, datos }: para enseñarla y para mandarla
async function ajusta(que, w, h, crece) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d')
  for (let e = Math.min(crece ? Infinity : 1, LADO / Math.max(w, h)); ; e *= .8) {
    cv.width = Math.round(w * e); cv.height = Math.round(h * e); if (Math.min(cv.width, cv.height) < 40) throw new Error('Demasiado pequeña')
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high'; x.drawImage(que, 0, 0, cv.width, cv.height)
    for (const calidad of [.9, .8, .65]) { const b = await aBlob(cv, calidad); if (b.size <= PESO) { const url = await aTexto(b); return { url, datos: url.slice(url.indexOf(',') + 1) } } }
  }
}
export const deLienzo = cv => ajusta(cv, cv.width, cv.height)
export async function deFichero(f) {
  const u = URL.createObjectURL(f), i = new Image()
  try { i.src = u; await i.decode(); return await ajusta(i, i.naturalWidth, i.naturalHeight, f.type === 'image/svg+xml') } finally { URL.revokeObjectURL(u) }
}
