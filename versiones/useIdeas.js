// TEMPORAL: las versiones de la estética. Es lo que hace componentes/espera/Ideas.jsx, sin el dibujo
import { useEffect, useMemo, useState } from 'react'
import { ETAPAS } from '../lib/comun/etapas.js'
import { useParticipa } from '../componentes/espera/participa.js'
import { mismaArroba } from '../componentes/espera/sesion.js'

const ORDENES = { firmas: (x, y) => y.firmas - x.firmas || (x.t < y.t ? 1 : -1), nuevas: (x, y) => x.t < y.t ? 1 : -1 }
const deEtapa = (i, e) => !e || (e === 'otra' ? !i.etapa : i.etapa === e)

export function useIdeas(ruta) {
  const { g, dentro, todo, ponTodo, falla, pide, manda } = useParticipa('ideas'), [etapa, ponEtapa] = useState(''), [orden, ponOrden] = useState('firmas'), [nueva, ponNueva] = useState(null)
  useEffect(() => { const e = new URLSearchParams(location.search).get('etapa') ?? ''; ponEtapa(e === 'otra' || ETAPAS.some(x => x.id === e) ? e : '') }, [])
  const [puestos, ponPuestos] = useState([])
  useEffect(() => { if (todo) ponPuestos(todo.ideas.toSorted(ORDENES[orden]).map(i => i.id)) }, [todo?.ideas.length, orden])
  const l = useMemo(() => { const m = new Map(todo?.ideas.map(i => [i.id, i])); return puestos.map(id => m.get(id)).filter(i => i && deEtapa(i, etapa)) }, [todo, puestos, etapa])
  const cuantas = e => todo?.ideas.filter(i => deEtapa(i, e)).length ?? 0
  const mira = e => { ponEtapa(e); history.replaceState(null, '', e ? `${ruta}?etapa=${e}` : ruta) }
  const cambia = (id, f) => ponTodo(t => ({ ...t, ideas: t.ideas.flatMap(i => i.id === id ? f(i) : [i]) }))
  const propone = datos => manda('POST', datos, async ({ id }) => { ponOrden('nuevas'); if (!deEtapa(datos, etapa)) mira(''); await pide(); ponNueva(id) })
  const firma = (i, si) => manda('PUT', { id: i.id, firma: si }, () => cambia(i.id, x => [{ ...x, firmada: si, firmas: x.firmas + (si ? 1 : -1), ultimas: [...x.ultimas.filter(a => !mismaArroba(a, g.a)), ...(si ? [g.a] : [])] }]))
  const retira = i => manda('DELETE', { id: i.id }, () => cambia(i.id, () => []))
  useEffect(() => { if (nueva) document.getElementById(nueva)?.focus() }, [nueva, puestos])
  const estado = falla ? 'No se han podido cargar las ideas.' : !todo ? 'Cargando las ideas…' : !l.length ? etapa ? 'Nadie ha propuesto nada para esta etapa todavía.' : 'Nadie ha propuesto nada todavía.' : ''
  return { g, dentro, todo, falla, trae: pide, etapa, mira, orden, ponOrden, cuantas, l, estado, propone, firma, retira }
}

// Lo de una idea: firmar, quitar la firma y retirarla
export function useIdea() {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null), [seguro, ponSeguro] = useState(false)
  const haz = async f => { ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  return { ocupado, dice, ponDice, seguro, ponSeguro, haz }
}
export const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
