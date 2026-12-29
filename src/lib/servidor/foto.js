// La foto de perfil. La da X al entrar; la de quien no ha entrado se le pide a Unavatar, que da pocas al día por conexión. Se guarda, y sirve para la página y para la tarjeta. Al quitarse de la lista se borra
import { del, get, put } from '@vercel/blob'
import { toca } from './lista.js'

const fichero = a => `foto-${a.toLowerCase()}`
async function baja(a, url, headers = {}) {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(6000) }), tipo = r.headers.get('content-type')?.split(';')[0]
  if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(tipo)) { console.error('Sin foto:', r.status, 'quedan', r.headers.get('x-rate-limit-remaining')); return null }
  const b = Buffer.from(await r.arrayBuffer()); if (b.length > 1e6) return null
  await put(fichero(a), b, { access: 'private', contentType: tipo, addRandomSuffix: false, allowOverwrite: true, abortSignal: AbortSignal.timeout(8000) })
  // Si se ha quitado de la lista mientras llegaba, la foto no se queda
  if ((await toca(a, null, () => ({ igual: true }))).fuera) { await del(fichero(a), { abortSignal: AbortSignal.timeout(5000) }); return null }
  return { tipo, b }
}

export async function foto(a) {
  const k = process.env.UNAVATAR_KEY
  try {
    const f = await get(fichero(a), { access: 'private', abortSignal: AbortSignal.timeout(5000) }); if (f) return { tipo: f.blob.contentType, b: Buffer.from(await new Response(f.stream).arrayBuffer()) }
    return await baja(a, `https://unavatar.io/x/${a}?fallback=false`, k ? { 'x-api-key': k } : {})
  } catch (e) { console.error('Sin foto:', e.message); return null }
}

// La que ha dicho X al entrar, en lugar de la que hubiera. Si no se puede, se entra igual
export async function ponFoto(a, url) {
  try {
    const u = new URL(url); if (u.host !== 'pbs.twimg.com') return void await del(fichero(a), { abortSignal: AbortSignal.timeout(5000) }) // no tiene foto: X le pone la gris, que está en otro sitio
    u.pathname = u.pathname.replace(/_normal(\.\w+)?$/, '_400x400$1'); await baja(a, u) // la normal mide 48 px
  } catch (e) { console.error('Sin foto de X:', e.message) }
}
