// El almacén de Vercel Blob, en memoria: lo justo de @vercel/blob para la página de espera. Ver pega.mjs
export class BlobPreconditionFailedError extends Error {}
const cosas = globalThis.almacenDePega ??= new Map(); let version = 0 // global: Next.js carga este fichero una vez por cada ruta
const tarda = () => new Promise(r => setTimeout(r, Math.random() * 4)) // para que dos escrituras puedan cruzarse, como en el de verdad

export async function get(nombre) {
  await tarda(); const c = cosas.get(nombre); if (!c) return null
  return { stream: new Response(c.datos).body, blob: { etag: c.etag, contentType: c.tipo } }
}
export async function put(nombre, datos, { contentType, ifMatch, allowOverwrite } = {}) {
  await tarda(); const c = cosas.get(nombre)
  if (ifMatch && c?.etag !== ifMatch) throw new BlobPreconditionFailedError('Alguien lo ha cambiado antes')
  if (c && !allowOverwrite) throw new Error('Ya existe')
  cosas.set(nombre, { datos: Buffer.from(datos), tipo: contentType, cuando: new Date(), etag: `"${Date.now()}-${Math.random()}-${++version}"` })
}
export async function del(nombres) { for (const n of [nombres].flat()) cosas.delete(n) }
export async function list({ prefix = '' } = {}) { await tarda(); return { hasMore: false, blobs: [...cosas].filter(([n]) => n.startsWith(prefix)).map(([pathname, c]) => ({ pathname, etag: c.etag, uploadedAt: c.cuando })) } }

// Solo para las pruebas
export const vacia = () => cosas.clear()
export const lee = nombre => cosas.get(nombre)?.datos.toString()
export const envejece = (nombre, dias) => { cosas.get(nombre).cuando = new Date(Date.now() - dias * 864e5) }
