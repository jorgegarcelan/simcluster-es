'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ARTICULOS, enFrase, NUEVO, seEnmienda } from '../../lib/comun/constitucion.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { Titular } from '../diseno/Titular.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { Idea } from './Idea.jsx'
import { useParticipa } from '../comun/participa.js'
import { Proponer } from './Proponer.jsx'
import { mismaArroba } from '../comun/sesion.js'
import css from './ideas.module.css'

const ORDENES = { firmas: (x, y) => y.firmas - x.firmas || (x.t < y.t ? 1 : -1), nuevas: (x, y) => x.t < y.t ? 1 : -1 }
const VER = [['', 'Todas'], ['enmiendas', 'Enmiendas'], ...ETAPAS.map(e => [e.id, e.titulo]), ['otra', OTRA]]
const deEtapa = (i, e) => !e || (e === 'otra' ? !i.etapa : e === 'enmiendas' ? !!i.articulo : e.startsWith('articulo:') ? i.articulo === e.slice(9) : i.etapa === e)

// Las ideas de la gente. Lo que se mira va en la dirección: las de una etapa (/ideas?etapa=elecciones), las enmiendas (/ideas?etapa=enmiendas) o las de un artículo (/ideas?articulo=capital)
export function Ideas() {
  const { g, dentro, todo, ponTodo, falla, pide, manda, falta } = useParticipa('ideas'), [etapa, ponEtapa] = useState(''), [orden, ponOrden] = useState('firmas'), [nueva, ponNueva] = useState(null)

  useEffect(() => { const q = new URLSearchParams(location.search), e = q.get('etapa') ?? '', a = q.get('articulo'); ponEtapa(a && seEnmienda(a) ? `articulo:${a}` : VER.some(([id]) => id === e) ? e : '') }, [])

  // Se ordena al cargar y al cambiar de orden. Si se moviera con cada firma, la idea se iría de debajo del dedo
  const [puestos, ponPuestos] = useState([]), ids = todo?.ideas.map(i => i.id).sort().join()
  useEffect(() => { if (todo) ponPuestos(todo.ideas.toSorted(ORDENES[orden]).map(i => i.id)) }, [ids, orden])
  const l = useMemo(() => { const m = new Map(todo?.ideas.map(i => [i.id, i])); return puestos.map(id => m.get(id)).filter(i => i && deEtapa(i, etapa)) }, [todo, puestos, etapa])
  const cuantas = e => todo?.ideas.filter(i => deEtapa(i, e)).length
  const mira = e => { ponEtapa(e); history.replaceState(null, '', e ? `/ideas?etapa=${e}` : '/ideas') }
  const articulo = etapa.startsWith('articulo:') ? etapa.slice(9) : null, suyo = ARTICULOS.find(x => x.id === articulo)

  const cambia = (id, f) => ponTodo(t => ({ ...t, ideas: t.ideas.flatMap(i => i.id === id ? f(i) : [i]) }))
  const propone = (datos, vacia) => manda('POST', datos, async ({ id }) => { vacia(); ponOrden('nuevas'); if (!deEtapa(datos, etapa)) mira(''); await pide(); ponNueva(id) })
  const firma = (i, si) => manda('PUT', { id: i.id, firma: si }, () => cambia(i.id, x => [{ ...x, firmada: si, firmas: x.firmas + (si ? 1 : -1), ultimas: [...x.ultimas.filter(a => !mismaArroba(a, g.a)), ...(si ? [g.a] : [])] }]))
  const retira = i => manda('DELETE', { id: i.id }, () => cambia(i.id, () => []))
  useEffect(() => { const e = nueva && document.getElementById(nueva); if (e) { e.focus(); ponNueva(null) } }, [nueva, puestos])

  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>Ideas para el país</Titular>
      <div className={css.cuerpo}>
        <div className={css.lado}>
          <p className={css.entrada}>Di qué falta, qué sobra o qué harías en una etapa de la <Link href="/hoja-de-ruta">hoja de ruta</Link>. También se presentan aquí las enmiendas a la <Link href="/constitucion">Constitución</Link>. Las que te gusten se firman.</p>
          {g !== undefined && (dentro ? <Proponer key={etapa} para={etapa === 'otra' ? '' : etapa === 'enmiendas' ? `articulo:${NUEVO}` : etapa} propone={propone} /> : <div className={css.entra}>
            <a className="boton" href="/api/x">Entrar con X</a>
            <p role="status">{falta ?? (g ? 'Entra con X para sellar tu DNIA. Después puedes proponer y firmar.' : 'Hace falta para proponer y para firmar.')}</p>
          </div>)}
        </div>

        <section className={css.lista} aria-label="Ideas">
          <Tramos nombre="Ver las de" className={css.etapas} opciones={VER.map(([e, titulo]) => [e, `${titulo} ${cuantas(e) || ''}`])} vale={articulo ? 'enmiendas' : etapa} pon={mira} />
          {articulo && <p className={css.solo}>Solo las {suyo ? `del ${enFrase(suyo)}` : 'que añaden un artículo'}. <button className="enlace" type="button" onClick={() => mira('enmiendas')}>Ver todas las enmiendas</button></p>}
          {todo?.ideas.length > 1 && <Tramos nombre="Orden" className={css.orden} opciones={[['firmas', 'Más firmadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} />}
          <p role="status" className={css.estado}>{falla ? 'No se han podido cargar las ideas.' : !todo ? 'Cargando las ideas…' : !l.length ? articulo ? suyo ? 'Nadie ha presentado una enmienda a este artículo todavía.' : 'Nadie ha propuesto un artículo todavía.' : etapa === 'enmiendas' ? 'Nadie ha presentado una enmienda todavía.' : etapa ? 'Nadie ha propuesto nada para esta etapa todavía.' : 'Nadie ha propuesto nada todavía.' : ''}</p>
          {falla && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
          <ul className={css.ideas}>{l.map(i => <Idea key={i.id} i={i} yo={dentro ? g.a : null} modera={!!todo.modera} firma={firma} retira={retira} />)}</ul>
        </section>
      </div>
    </main>
  )
}
