// Los avisos de los concursos: los calcula src/lib/comun/avisos.js con lo último que ha contestado /api/concursos, lo pida la barra o lo pida la página
import { useEffect, useState, useSyncExternalStore } from 'react'
import { avisos, mirado } from '../../lib/comun/avisos.js'

let todo = null, hay = null // hay: null hasta que se sabe
const oyen = new Set()
const lee = () => { try { return JSON.parse(localStorage.avisos) } catch { return {} } } // lo que ya se ha visto en este navegador
function rehaz() {
  const visto = lee(); hay = avisos(todo.concursos, { dentro: !!todo.yo, visto }).map(x => ({ ...x, nuevo: !visto[x.concurso]?.ids.includes(x.id) }))
  for (const f of oyen) f()
}
export function apunta(r) { todo = r; rehaz() }

export const useAvisos = () => useSyncExternalStore(f => { oyen.add(f); return () => oyen.delete(f) }, () => hay, () => null)

// Los que había al abrir la página, que con eso dejan de contar en la barra. Los que piden algo se van al hacerlo. id: solo los de un concurso
export function useAvisosAqui(id) {
  const ahora = useAvisos(), [foto, ponFoto] = useState(null)
  useEffect(() => {
    if (!ahora || foto) return
    ponFoto(ahora.filter(x => !id || x.concurso === id))
    const visto = lee(); for (const c of todo.concursos) if (!id || c.id === id) visto[c.id] = mirado(c, ahora.filter(x => x.concurso === c.id))
    try { localStorage.avisos = JSON.stringify(visto) } catch { /* se verán otra vez */ }
    rehaz()
  }, [ahora])
  return foto?.filter(x => !x.falta || ahora.some(y => y.id === x.id)) ?? []
}
