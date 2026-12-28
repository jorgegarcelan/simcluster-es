// Lo que hablan las páginas de las ideas y de los concursos con /api/ideas y /api/concursos
import { useCallback, useEffect, useState } from 'react'
import { refresca, useYo, yo } from './sesion.js'

export async function trae(ruta, mias) {
  const r = await fetch(`/api/${ruta}${mias ? '?mias' : ''}`, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw r.status
  return r.json()
}
// Devuelve [si ha ido bien, lo que contesta]
async function manda(ruta, metodo, datos) {
  try {
    const r = await fetch(`/api/${ruta}`, { method: metodo, headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos), signal: AbortSignal.timeout(20000) }); return [r.ok, await r.json()]
  } catch { return [false, {}] }
}
const FALLOS = { fuera: 'Se ha cerrado tu sesión. Entra otra vez con X.', tope: 'Has llegado al tope de hoy. Prueba mañana.', noEsta: 'Ya no está.' }

// g: quién eres, como lo dice useYo. dentro: si has entrado con X. todo: lo que contesta la ruta. manda: devuelve lo que ha pasado si algo va mal, y si va bien llama a luego
export function useParticipa(ruta) {
  const g = useYo(), dentro = !!g?.j, [todo, ponTodo] = useState(null), [falla, ponFalla] = useState(false)
  useEffect(() => { refresca() }, [])
  const pide = useCallback(async () => { try { const r = await trae(ruta, dentro); ponTodo(r); ponFalla(false) } catch { ponFalla(true) } }, [ruta, dentro])
  useEffect(() => { if (g !== undefined) pide() }, [g === undefined, pide])
  const pideYDi = async (metodo, datos, luego) => {
    const [ok, r] = await manda(ruta, metodo, datos); if (ok) { await luego(r); return }
    if (r.error === 'fuera') yo(null)
    return r.dice ?? FALLOS[r.error] ?? 'No se ha podido guardar. Prueba otra vez.'
  }
  return { g, dentro, todo, ponTodo, falla, pide, manda: pideYDi }
}

export const firmas = n => n === 1 ? '1 firma' : `${n} firmas`
export const votos = n => n === 1 ? '1 voto' : `${n} votos`
