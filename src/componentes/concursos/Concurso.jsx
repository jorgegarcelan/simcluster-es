'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { abre, cierra, concurso, pideElVoto, primera, queEspera, sePresenta } from '../../lib/comun/concursos.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { useParticipa, votos } from '../comun/participa.js'
import { Titular } from '../diseno/Titular.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { Bases } from './Bases.jsx'
import { Candidatura } from './Candidatura.jsx'
import { Presentarse } from './Presentarse.jsx'
import css from './concursos.module.css'

// Un concurso: a la izquierda, qué se pide y tu candidatura; a la derecha, la papeleta con todas. Debajo, mientras está abierto, sus bases
// mira: la candidatura por la que se abre, si se llega por el enlace de quien pide el voto
export function Concurso({ id, mira }) {
  const { g, dentro, todo, ponTodo, falla, pide, manda, falta } = useParticipa('concursos'), c = concurso(id, todo?.concursos), [orden, ponOrden] = useState('votos'), [nueva, ponNueva] = useState(mira)
  const de = todo?.concursos.find(x => x.id === id), l = de?.candidaturas ?? [], mia = l.find(x => x.mia), cerrado = de && !de.abierto, va = primera(c, l), ids = l.map(x => x.id).sort().join()

  const avisos = useAvisosAqui(id).filter(x => !['abierto', 'gana'].includes(x.que)) // eso ya lo dice la página

  // Vienen ordenadas por votos. Si se movieran con cada uno, la candidatura se iría de debajo del dedo
  const [puestos, ponPuestos] = useState([])
  useEffect(() => { ponPuestos((orden === 'votos' ? l : l.toSorted((x, y) => x.t < y.t ? 1 : -1)).map(x => x.id)) }, [ids, orden])
  const vista = useMemo(() => { const m = new Map(l.map(x => [x.id, x])); return puestos.map(p => m.get(p)).filter(Boolean) }, [todo, puestos])

  const cambia = f => ponTodo(t => ({ ...t, concursos: t.concursos.map(x => x.id === id ? { ...x, candidaturas: f(x.candidaturas) } : x) }))
  const presenta = datos => manda('POST', { concurso: id, ...datos }, async r => { ponOrden('nuevas'); await pide(); ponNueva(r.id) })
  const vota = (x, si) => manda('PUT', { id: x.id, voto: si }, () => cambia(l => l.map(y => { const era = y.votada, es = si && y.id === x.id; return { ...y, votada: es, votos: y.votos + es - !!era } })))
  const retira = x => manda('DELETE', { id: x.id }, () => cambia(l => l.filter(y => y.id !== x.id)))
  useEffect(() => { const e = nueva && document.getElementById(nueva); if (e) { e.focus(); ponNueva(null) } }, [nueva, puestos])

  const ganadora = va && <p className={css.tuya}>Ha ganado «{va.texto}»{va.a && `, de @${va.a}`}{va.votos && `, con ${votos(va.votos)}`}.</p>
  const presentada = mia && <p>Te has presentado con «{mia.texto}».</p>, enX = mia && <a className="boton" href={pideElVoto(c, mia)} target="_blank" rel="noopener">Pedir el voto en X</a>
  const papeleta = (
    <section className={`hoja ${css.papeleta}`} aria-labelledby="papeleta">
      <div className={css.cabeza}>
        <h2 id="papeleta">{cerrado ? 'Cómo quedó' : 'Papeleta'}</h2>
        {c.espera && c.aplazado && <p className="tampon">Aplazado</p>}
        {l.length > 1 && <Tramos nombre="Orden" opciones={[['votos', 'Más votadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} />}
      </div>
      <p role="status" className={css.estado}>{falla ? 'No se han podido cargar las candidaturas.' : !todo ? 'Cargando las candidaturas…' : !l.length ? cerrado ? 'No se presentó nadie.' : sePresenta(c) ? 'No se ha presentado nadie todavía.' : `Las candidaturas se presentan desde el ${abre(c)}.` : mira && !l.some(x => x.id === mira) ? 'La candidatura de ese enlace ya no está.' : ''}</p>
      {falla && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
      <ul className={css.candidaturas}>{vista.map(x => <Candidatura key={x.id} x={x} c={c} dentro={dentro} cerrado={cerrado} gana={cerrado && x.id === va?.id} vota={vota} retira={retira} />)}</ul>
    </section>
  )

  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>{c.titulo}</Titular>
      <div className={css.uno}>
        <div className={css.lado}>
          <p><Link href="/concursos">Todos los concursos</Link></p>
          <p className={css.de}>{c.que} {c.gana}</p>
          {c.fuente && <p className={css.abajo}><a href={c.fuente.url}>{c.fuente.dice}</a></p>}
          <p className={css.fecha}>{!de ? ' ' : cerrado ? `Se cerró el ${cierra(c)}.` : `${c.espera ? `${queEspera(c)} ` : ''}Se cierra el ${cierra(c)} a las 23:59, hora peninsular.`}</p>
          {!cerrado && <p className={css.abajo}><a href="#bases">{c.plantillas ? 'Reglas, plantillas y encargo para tu agente de IA' : 'Reglas y encargo para tu agente de IA'}</a></p>}
          {c.espera && c.aplazado && <p className={css.abajo}>Las candidaturas y los votos que ya hay siguen contando.{sePresenta(c) && ' Mientras tanto te puedes presentar o retirar la tuya, pero no votar.'}</p>}
          <Avisos l={avisos} />
          {cerrado ? ganadora
            : mia ? <div className={css.tuya}>{presentada}{enX}</div>
            : g === undefined || !de && (dentro || !falla) || !sePresenta(c) ? null
            : dentro ? <Presentarse c={c} yo={g} presenta={presenta} />
            : <div className={css.tuya}><a className="boton" href="/api/x">Entrar con X</a><p role="status">{falta ?? (c.espera ? 'Hace falta para presentarse.' : 'Hace falta para presentarse y para votar.')}</p></div>}
        </div>
        {papeleta}
      </div>
      {!cerrado && <Bases c={c} />}
    </main>
  )
}
