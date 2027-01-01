// Lo que sabe este navegador de ti. Quién eres lo dice una cookie que pone el servidor y que la página no puede leer;
// aquí se guarda lo último que contestó, para pintarlo sin esperar.
import { useMemo, useSyncExternalStore } from 'react'

let aparte = null // lo mismo, por si el navegador no deja guardar
let preguntado = false // si ya ha contestado el servidor. Hasta entonces, que aquí no haya nada no quiere decir que no seas nadie
const oyen = new Set()
const avisa = () => { for (const f of oyen) f() }
const guardado = () => { let t = null; try { t = localStorage.lista } catch { /* se puede seguir */ } return t ?? aparte ?? (preguntado ? null : undefined) }
const lee = t => { try { const g = JSON.parse(t); return g?.ya ? null : g } catch { return null } } // ya: de cuando se podía escribir la arroba de otra persona
export function yo(v) {
  if (v === undefined) return lee(guardado())
  aparte = v ? JSON.stringify(v) : null
  try { if (v) localStorage.lista = aparte; else localStorage.removeItem('lista') } catch { /* se puede seguir */ }
  avisa()
}
// Avisa cuando cambia, también desde otra pestaña
export function oye(f) {
  const otra = e => { if (e.key === 'lista' || e.key === null) { aparte = null; f() } }
  oyen.add(f); addEventListener('storage', otra); return () => { oyen.delete(f); removeEventListener('storage', otra) }
}
// Quién eres, en un componente. null: nadie. undefined: aún no se sabe
export function useYo() {
  const t = useSyncExternalStore(oye, guardado, () => undefined)
  return useMemo(() => t === undefined ? undefined : lee(t), [t])
}

// Llama a /api/lista. Devuelve [si ha ido bien, lo que contesta]. Buscar o leer tuits puede tardar
export async function pide(metodo, datos) {
  const lento = datos?.busca || datos?.enlace
  try {
    const r = await fetch('/api/lista', {
      method: metodo,
      headers: { 'content-type': 'application/json' },
      ...(datos && { body: JSON.stringify({ clave: yo()?.clave, ...datos }) }),
      signal: AbortSignal.timeout(lento ? 115e3 : 2e4),
    })
    return [r.ok, await r.json()]
  } finally { if (!preguntado) { preguntado = true; avisa() } }
}

// En las páginas que no son la portada: renueva la cookie, y se entera de si la sesión se ha cerrado
export async function refresca() {
  // Si acaba de volver de X, lo que recordaba el navegador puede ser de otra cuenta
  if (location.hash === '#x=bien') { yo(null); history.replaceState(null, '', location.pathname + location.search) }
  const antes = yo()
  // Quien entró antes de que hubiera cookie manda su clave y la recibe ahora, como en la portada
  const [ok, q] = await (antes?.clave ? pide('PUT', { arroba: antes.a }) : pide('GET')).catch(() => [false, {}]); if (yo()?.a !== antes?.a) return
  const a = q.a ?? (ok && antes?.clave ? antes.a : null)
  if (a) yo({ ...antes, ...q, a }); else if (antes && (ok || q.error === 'fuera')) yo(null)
}
export async function cierraSesion() {
  const [ok] = await pide('DELETE', { arroba: yo()?.a, sal: true }).catch(() => [false]); if (ok) yo(null)
  return ok
}

export const mismaArroba = (a, b) => a?.toLowerCase() === b?.toLowerCase()
export const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches
