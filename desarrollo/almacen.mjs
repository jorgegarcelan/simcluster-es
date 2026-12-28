// El almacén de Vercel Blob, en memoria: lo justo de @vercel/blob para la web. Ver pega.mjs
const cosas = globalThis.almacenDePega ??= new Map() // global: Next.js carga este fichero una vez por cada ruta
let roto = false
const tarda = () => new Promise(r => setTimeout(r, Math.random() * 4)) // para que dos escrituras puedan cruzarse, como en el de verdad

export async function get(nombre) {
  await tarda(); const c = cosas.get(nombre); if (!c) return null
  return { stream: new Response(c.datos).body, blob: { contentType: c.tipo } }
}
export async function put(nombre, datos, { contentType, allowOverwrite } = {}) {
  await tarda(); const c = cosas.get(nombre)
  if (c && !allowOverwrite) throw new Error('Ya existe')
  cosas.set(nombre, { datos: Buffer.from(datos), tipo: contentType, cuando: new Date() })
}
export async function del(nombres) { if (roto) throw new Error('El almacén no responde'); for (const n of [nombres].flat()) cosas.delete(n) }
export async function list({ prefix = '' } = {}) { await tarda(); return { hasMore: false, blobs: [...cosas].filter(([n]) => n.startsWith(prefix)).map(([pathname, c]) => ({ pathname, uploadedAt: c.cuando })) } }

// Solo para las pruebas
export const vacia = () => { cosas.clear(); roto = false }
export const rompe = si => { roto = si } // mientras esté roto, no borra
export const lee = nombre => cosas.get(nombre)?.datos.toString()
export const envejece = (nombre, dias) => { cosas.get(nombre).cuando = new Date(Date.now() - dias * 864e5) }
