'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ARTICULOS, enFrase, NUEVO, seEnmienda } from '../../lib/comun/constitucion.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { rutaDeIdea } from '../../lib/comun/ideas.js'
import { entraDesde } from '../../lib/comun/vuelta.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import panel from '../panel/panel.module.css'
import { Tarjeta } from '../panel/piezas.jsx'
import { Idea } from './Idea.jsx'
import { firmas, useParticipa } from '../comun/participa.js'
import { Proponer } from './Proponer.jsx'
import { mismaArroba } from '../comun/sesion.js'
import css from './ideas.module.css'

const ORDENES = { firmas: (x, y) => y.firmas - x.firmas || (x.t < y.t ? 1 : -1), nuevas: (x, y) => x.t < y.t ? 1 : -1 }
const VER = [['', 'Todas'], ['enmiendas', 'Enmiendas'], ...ETAPAS.map(e => [e.id, e.titulo]), ['otra', OTRA]]
const deEtapa = (i, e) => !e || (e === 'otra' ? !i.etapa : e === 'enmiendas' ? !!i.articulo : e.startsWith('articulo:') ? i.articulo === e.slice(9) : i.etapa === e)

// Las ideas de la gente. Lo que se mira va en la dirección: las de una etapa (/ideas?etapa=elecciones), las enmiendas (/ideas?etapa=enmiendas) o las de un artículo (/ideas?articulo=capital)
// enlace: la idea por la que se abre, si se llega por un post. Va la primera y en grande hasta que se mira otra cosa
export function Ideas({ enlace }) {
  const { g, dentro, todo, ponTodo, falla, pide, manda, falta } = useParticipa('ideas'), [etapa, ponEtapa] = useState(''), [orden, ponOrden] = useState('firmas'), [abierta, ponAbierta] = useState(enlace), [nueva, ponNueva] = useState(enlace)

  useEffect(() => { const q = new URLSearchParams(location.search), e = q.get('etapa') ?? '', a = q.get('articulo'); ponEtapa(a && seEnmienda(a) ? `articulo:${a}` : VER.some(([id]) => id === e) ? e : '') }, [])

  // Se ordena al cargar y al cambiar de orden. Si se moviera con cada firma, la idea se iría de debajo del dedo
  const [puestos, ponPuestos] = useState([]), ids = todo?.ideas.map(i => i.id).sort().join()
  useEffect(() => { if (todo) ponPuestos(todo.ideas.toSorted((x, y) => (y.id === abierta) - (x.id === abierta) || ORDENES[orden](x, y)).map(i => i.id)) }, [ids, orden, abierta])
  const l = useMemo(() => { const m = new Map(todo?.ideas.map(i => [i.id, i])); return puestos.map(id => m.get(id)).filter(i => i && deEtapa(i, etapa)) }, [todo, puestos, etapa])
  const cuantas = e => todo?.ideas.filter(i => deEtapa(i, e)).length
  const mira = e => { ponAbierta(null); ponEtapa(e); history.replaceState(null, '', e ? `/ideas?etapa=${e}` : '/ideas') }
  const ordena = o => { ponAbierta(null); ponOrden(o) }
  const articulo = etapa.startsWith('articulo:') ? etapa.slice(9) : null, suyo = ARTICULOS.find(x => x.id === articulo)

  const cambia = (id, f) => ponTodo(t => ({ ...t, ideas: t.ideas.flatMap(i => i.id === id ? f(i) : [i]) }))
  const propone = (datos, vacia) => manda('POST', datos, async ({ id }) => { vacia(); ordena('nuevas'); if (!deEtapa(datos, etapa)) mira(''); await pide(); ponNueva(id) })
  const firma = (i, si) => manda('PUT', { id: i.id, firma: si }, () => cambia(i.id, x => [{ ...x, firmada: si, firmas: x.firmas + (si ? 1 : -1), ultimas: [...x.ultimas.filter(a => !mismaArroba(a, g.a)), ...(si ? [g.a] : [])] }]))
  const retira = i => manda('DELETE', { id: i.id }, () => cambia(i.id, () => []))
  useEffect(() => { const e = nueva && document.getElementById(nueva); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView(); ponNueva(null) } }, [nueva, puestos])

  const cuantasFirmas = todo?.ideas.reduce((n, i) => n + i.firmas, 0)
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="participa" titulo="Ideas para el país" dice={todo?.ideas.length > 1 && `${todo.ideas.length} ideas, con ${firmas(cuantasFirmas)}` || ' '} />
      <div className={css.cuerpo}>
        {g !== undefined && (dentro ? <Proponer key={etapa} yo={g} para={etapa === 'otra' ? '' : etapa === 'enmiendas' ? `articulo:${NUEVO}` : etapa} propone={propone} /> : <section className={`${panel.tarjeta} ${css.entra}`} aria-labelledby="falta">
          <h2 id="falta">¿Qué le falta al país?</h2>
          <p role="status">{falta ?? (g ? 'Entra con X para sellar tu DNIA. Después puedes proponer y firmar.' : 'Entra con X para decirlo y para firmar las ideas de los demás.')}</p>
          <a className="boton" href={entraDesde(abierta ? rutaDeIdea(abierta) : '/ideas')}>Entrar con X</a>
        </section>)}

        <Tarjeta id="temas" icono="ideas" titulo="Temas" className={css.temas}>
          <Tramos lista nombre="Ver las de" opciones={VER.map(([e, titulo]) => [e, titulo, cuantas(e)])} vale={articulo ? 'enmiendas' : etapa} pon={mira} />
          <p>Las etapas son las de la <Link href="/hoja-de-ruta">hoja de ruta</Link>. Las enmiendas cambian la <Link href="/constitucion">Constitución</Link>.</p>
        </Tarjeta>

        <section className={css.lista} aria-label="Ideas">
          {(articulo || todo?.ideas.length > 1) && <div className={css.mando}>
            {articulo && <p>Solo las {suyo ? `del ${enFrase(suyo)}` : 'que añaden un artículo'}. <button className="enlace" type="button" onClick={() => mira('enmiendas')}>Ver todas las enmiendas</button></p>}
            {todo?.ideas.length > 1 && <Tramos nombre="Orden" opciones={[['firmas', 'Más firmadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ordena} />}
          </div>}
          <p role="status" className={css.estado}>{falla ? 'No se han podido cargar las ideas.' : !todo ? 'Cargando las ideas…' : abierta && !todo.ideas.some(i => i.id === abierta) ? 'La idea de ese enlace ya no está.' : !l.length ? articulo ? suyo ? 'Nadie ha presentado una enmienda a este artículo todavía.' : 'Nadie ha propuesto un artículo todavía.' : etapa === 'enmiendas' ? 'Nadie ha presentado una enmienda todavía.' : etapa ? 'Nadie ha propuesto nada para esta etapa todavía.' : 'Nadie ha propuesto nada todavía.' : ''}</p>
          {falla && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
          {l.length > 0 && <ul className={`${panel.tablero} ${css.ideas}`}>{l.map((i, n) => <Idea key={i.id} i={i} grande={i.id === abierta || !n && orden === 'firmas' && i.firmas > 0 && l.length > 1} abierta={i.id === abierta} yo={dentro ? g.a : null} firma={firma} retira={retira} />)}</ul>}
        </section>
      </div>
    </main>
  )
}
