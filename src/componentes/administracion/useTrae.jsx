import { useCallback, useEffect, useRef, useState } from 'react'
import { trae } from '../comun/participa.js'

// Lo que se lee de /api/administracion. ruta: sin ella no se pide nada. r: lo que contesta, o null mientras llega. Si se pide dos veces, vale la última
export function useTrae(ruta) {
  const [r, ponR] = useState(null), [falla, ponFalla] = useState(null), vez = useRef(0)
  const pide = useCallback(async () => { if (!ruta) return; const n = ++vez.current, vale = () => n === vez.current; ponFalla(null); try { const q = await trae(`administracion/${ruta}`); if (vale()) ponR(q) } catch (e) { if (vale()) ponFalla(e) } }, [ruta])
  useEffect(() => { pide() }, [pide])
  return { r, falla, pide }
}

// Qué pasa mientras no hay nada que enseñar. falla: lo que ha contestado la ruta si no ha ido bien. Un 404 es que quien mira ya no tiene rol. nada: lo que se dice si no hay nada
export function Estado({ falla, r, nada, pide }) {
  return <>
    <p role="status">{falla === 404 ? 'Se ha cerrado tu sesión o ya no tienes un rol.' : falla ? 'No se ha podido cargar.' : !r ? 'Cargando…' : nada}</p>
    {falla && (falla === 404 ? <a href="/perfil">Ir a tu perfil</a> : <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>)}
  </>
}
