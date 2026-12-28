// TEMPORAL: las versiones de la estética. Es lo que hace componentes/espera/Ideas.jsx, sin el dibujo
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ETAPAS } from '../lib/comun/etapas.js'
import { mandaIdea, traeIdeas } from '../componentes/espera/ideas.js'
import { mismaArroba, refresca, useYo, yo } from '../componentes/espera/sesion.js'

const ORDENES = { firmas: (x, y) => y.firmas - x.firmas || (x.t < y.t ? 1 : -1), nuevas: (x, y) => x.t < y.t ? 1 : -1 }
const deEtapa = (i, e) => !e || (e === 'otra' ? !i.etapa : i.etapa === +e)
const FALLOS = { fuera: 'Se ha cerrado tu sesión. Entra otra vez con X.', tope: 'Has llegado al tope de hoy. Prueba mañana.', noEsta: 'Esa idea ya no está.' }

export function useIdeas(ruta) {
  const g = useYo(), dentro = !!g?.j
  const [todo, ponTodo] = useState(null), [falla, ponFalla] = useState(false), [etapa, ponEtapa] = useState(''), [orden, ponOrden] = useState('firmas'), [nueva, ponNueva] = useState(null)
  useEffect(() => { const e = new URLSearchParams(location.search).get('etapa') ?? ''; ponEtapa(e === 'otra' || ETAPAS.some(x => String(x.n) === e) ? e : ''); refresca() }, [])
  const trae = useCallback(async () => { try { const r = await traeIdeas(dentro); ponTodo(r); ponFalla(false); return r } catch { ponFalla(true) } }, [dentro])
  useEffect(() => { if (g !== undefined) trae() }, [g === undefined, trae])
  const [puestos, ponPuestos] = useState([])
  useEffect(() => { if (todo) ponPuestos(todo.ideas.toSorted(ORDENES[orden]).map(i => i.id)) }, [todo?.ideas.length, orden])
  const l = useMemo(() => { const m = new Map(todo?.ideas.map(i => [i.id, i])); return puestos.map(id => m.get(id)).filter(i => i && deEtapa(i, etapa)) }, [todo, puestos, etapa])
  const cuantas = e => todo?.ideas.filter(i => deEtapa(i, e)).length ?? 0
  const mira = e => { ponEtapa(e); history.replaceState(null, '', e ? `${ruta}?etapa=${e}` : ruta) }
  const manda = async (metodo, datos, luego) => {
    const [ok, r] = await mandaIdea(metodo, datos); if (ok) { await luego(r); return }
    if (r.error === 'fuera') yo(null)
    return r.dice ?? FALLOS[r.error] ?? 'No se ha podido guardar. Prueba otra vez.'
  }
  const cambia = (id, f) => ponTodo(t => ({ ...t, ideas: t.ideas.flatMap(i => i.id === id ? f(i) : [i]) }))
  const propone = datos => manda('POST', datos, async ({ id }) => { ponOrden('nuevas'); if (!deEtapa(datos, etapa)) mira(''); await trae(); ponNueva(id) })
  const firma = (i, si) => manda('PUT', { id: i.id, firma: si }, () => cambia(i.id, x => [{ ...x, firmada: si, firmas: x.firmas + (si ? 1 : -1), ultimas: [...x.ultimas.filter(a => !mismaArroba(a, g.a)), ...(si ? [g.a] : [])] }]))
  const retira = i => manda('DELETE', { id: i.id }, () => cambia(i.id, () => []))
  useEffect(() => { if (nueva) document.getElementById(nueva)?.focus() }, [nueva, puestos])
  const estado = falla ? 'No se han podido cargar las ideas.' : !todo ? 'Cargando las ideas…' : !l.length ? etapa ? 'Nadie ha propuesto nada para esta etapa todavía.' : 'Nadie ha propuesto nada todavía.' : ''
  return { g, dentro, todo, falla, trae, etapa, mira, orden, ponOrden, cuantas, l, estado, propone, firma, retira }
}

// Lo de una idea: firmar, quitar la firma y retirarla
export function useIdea() {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null), [seguro, ponSeguro] = useState(false)
  const haz = async f => { ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  return { ocupado, dice, ponDice, seguro, ponSeguro, haz }
}
export const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
