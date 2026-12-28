'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { Titular } from '../diseno/Titular.jsx'
import { Idea } from './Idea.jsx'
import { useParticipa } from '../comun/participa.js'
import { Proponer } from './Proponer.jsx'
import { mismaArroba } from '../comun/sesion.js'
import css from './ideas.module.css'

const ORDENES = { firmas: (x, y) => y.firmas - x.firmas || (x.t < y.t ? 1 : -1), nuevas: (x, y) => x.t < y.t ? 1 : -1 }
const deEtapa = (i, e) => !e || (e === 'otra' ? !i.etapa : i.etapa === e)

// Las ideas de la gente. La etapa que se mira va en la dirección (/ideas?etapa=elecciones)
export function Ideas() {
  const { g, dentro, todo, ponTodo, falla, pide, manda, falta } = useParticipa('ideas'), [etapa, ponEtapa] = useState(''), [orden, ponOrden] = useState('firmas'), [nueva, ponNueva] = useState(null)

  useEffect(() => { const e = new URLSearchParams(location.search).get('etapa') ?? ''; ponEtapa(e === 'otra' || ETAPAS.some(x => x.id === e) ? e : '') }, [])

  // Se ordena al cargar y al cambiar de orden. Si se moviera con cada firma, la idea se iría de debajo del dedo
  const [puestos, ponPuestos] = useState([]), ids = todo?.ideas.map(i => i.id).sort().join()
  useEffect(() => { if (todo) ponPuestos(todo.ideas.toSorted(ORDENES[orden]).map(i => i.id)) }, [ids, orden])
  const l = useMemo(() => { const m = new Map(todo?.ideas.map(i => [i.id, i])); return puestos.map(id => m.get(id)).filter(i => i && deEtapa(i, etapa)) }, [todo, puestos, etapa])
  const cuantas = e => todo?.ideas.filter(i => deEtapa(i, e)).length ?? 0
  const mira = e => { ponEtapa(e); history.replaceState(null, '', e ? `/ideas?etapa=${e}` : '/ideas') }

  const cambia = (id, f) => ponTodo(t => ({ ...t, ideas: t.ideas.flatMap(i => i.id === id ? f(i) : [i]) }))
  const propone = datos => manda('POST', datos, async ({ id }) => { ponOrden('nuevas'); if (!deEtapa(datos, etapa)) mira(''); await pide(); ponNueva(id) })
  const firma = (i, si) => manda('PUT', { id: i.id, firma: si }, () => cambia(i.id, x => [{ ...x, firmada: si, firmas: x.firmas + (si ? 1 : -1), ultimas: [...x.ultimas.filter(a => !mismaArroba(a, g.a)), ...(si ? [g.a] : [])] }]))
  const retira = i => manda('DELETE', { id: i.id }, () => cambia(i.id, () => []))
  useEffect(() => { if (nueva) document.getElementById(nueva)?.focus() }, [nueva, puestos])

  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>Ideas para el país</Titular>
      <div className={css.cuerpo}>
        <div className={css.lado}>
          <p className={css.entrada}>Di qué falta, qué sobra o qué harías en una etapa de la <Link href="/hoja-de-ruta">hoja de ruta</Link>. Las ideas que te gusten se firman.</p>
          {g !== undefined && (dentro ? <Proponer key={etapa} etapa={etapa} propone={propone} /> : <div className={css.entra}>
            <a className="boton" href="/api/x">Entrar con X</a>
            <p role="status">{falta ?? (g ? 'Entra con X para sellar tu DNIA. Después puedes proponer y firmar.' : 'Hace falta para proponer y para firmar.')}</p>
          </div>)}
        </div>

        <section className={css.lista} aria-label="Ideas">
          <div className={css.filtros}>
            <div><label htmlFor="ver">Ver las de</label>
              <select id="ver" value={etapa} onChange={e => mira(e.target.value)}>
                <option value="">Todas las etapas ({cuantas('')})</option>
                {ETAPAS.map(e => <option key={e.id} value={e.id}>{e.n}. {e.titulo} ({cuantas(e.id)})</option>)}
                <option value="otra">{OTRA} ({cuantas('otra')})</option>
              </select></div>
            <div><label htmlFor="orden">Orden</label>
              <select id="orden" value={orden} onChange={e => ponOrden(e.target.value)}><option value="firmas">Más firmadas</option><option value="nuevas">Más nuevas</option></select></div>
          </div>
          <p role="status" className={css.estado}>{falla ? 'No se han podido cargar las ideas.' : !todo ? 'Cargando las ideas…' : !l.length ? etapa ? 'Nadie ha propuesto nada para esta etapa todavía.' : 'Nadie ha propuesto nada todavía.' : ''}</p>
          {falla && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
          <ul className={css.ideas}>{l.map(i => <Idea key={i.id} i={i} yo={dentro ? g.a : null} modera={!!todo.modera} firma={firma} retira={retira} />)}</ul>
        </section>
      </div>
    </main>
  )
}
