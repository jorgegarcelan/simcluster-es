// Lo que hablan las páginas de las ideas y de los concursos con /api/ideas y /api/concursos
import { useCallback, useEffect, useRef, useState } from 'react'
import { apunta } from './avisos.js'
import { refresca, useYo, yo } from './sesion.js'

// Si varias piezas de la página piden lo mismo a la vez, se pide una vez
const enCamino = new Map()
export function trae(ruta, mias) {
  const u = `/api/${ruta}${mias ? '?mias' : ''}`
  if (!enCamino.has(u)) { const p = fetch(u, { signal: AbortSignal.timeout(15000) }).then(r => { if (!r.ok) throw r.status; return r.json() }).finally(() => { if (enCamino.get(u) === p) enCamino.delete(u) }); enCamino.set(u, p) }
  return enCamino.get(u)
}
// Devuelve [si ha ido bien, lo que contesta]
export async function manda(ruta, metodo, datos) {
  try {
    const r = await fetch(`/api/${ruta}`, { method: metodo, headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos), signal: AbortSignal.timeout(datos.busca ? 120000 : datos.imagenes?.length || datos.enlace || datos.copia ? 90000 : 20000) }); return [r.ok, await r.json()]
  } catch { return [false, {}] } finally { enCamino.clear() } // lo que se pidiera antes ya no vale
}
const FALLOS = { fuera: 'Se ha cerrado tu sesión. Entra otra vez con X.', tope: 'Has llegado al tope de hoy. Prueba mañana.', noEsta: 'Ya no está.', rol: 'Tu rol no te deja hacer eso.', parada: 'Quien lleva la web ha parado los cambios. Se puede mirar todo, pero no cambiar nada. Prueba más tarde.' }
export const fallo = r => r.dice ?? FALLOS[r.error] ?? 'No se ha podido guardar. Prueba otra vez.'

// g: quién eres, como lo dice useYo. dentro: si has entrado con X. todo: lo que contesta la ruta. manda: devuelve lo que ha pasado si algo va mal, y si va bien llama a luego. falta: por qué hay que volver a entrar
export function useParticipa(ruta) {
  const g = useYo(), dentro = !!g?.j, [todo, ponTodo] = useState(null), [falla, ponFalla] = useState(false), [falta, ponFalta] = useState(null)
  // A quien le falta la cookie, porque entró antes de que la hubiera, se le espera: sin ella el servidor no sabe quién es
  const [conCookie, ponConCookie] = useState(false)
  useEffect(() => { if (!yo()?.clave) ponConCookie(true); refresca().finally(() => ponConCookie(true)) }, [])
  // Si se pide dos veces, vale la última, aunque la otra tarde más en llegar
  const vez = useRef(0)
  const pide = useCallback(async () => { const n = ++vez.current, vale = () => n === vez.current; try { const r = await trae(ruta, dentro); if (vale()) { ponTodo(r); ponFalla(false) } } catch { if (vale()) ponFalla(true) } }, [ruta, dentro])
  useEffect(() => { if (g !== undefined && conCookie) pide() }, [g === undefined, conCookie, pide])
  useEffect(() => { if (todo && ruta === 'concursos') apunta(todo) }, [todo]) // al votar o presentarse cambian los avisos
  const pideYDi = async (metodo, datos, luego) => {
    const [ok, r] = await manda(ruta, metodo, datos); if (ok) { await luego(r); return }
    if (r.error === 'fuera') { ponFalta(FALLOS.fuera); yo(null) }
    return fallo(r)
  }
  return { g, dentro, todo, ponTodo, falla, pide, manda: pideYDi, falta }
}
// Lo que se está escribiendo. Se guarda mientras dure la pestaña, para que no se pierda al cambiar de etapa ni al salir a X para entrar otra vez
export function useBorrador(nombre) {
  const [v, ponV] = useState(() => { try { return sessionStorage[nombre] ?? '' } catch { return '' } })
  return [v, t => { ponV(t); try { if (t) sessionStorage[nombre] = t; else sessionStorage.removeItem(nombre) } catch { /* se puede seguir */ } }]
}

export const firmas = n => n === 1 ? '1 firma' : `${n} firmas`
export const votos = n => n === 1 ? '1 voto' : `${n} votos`
