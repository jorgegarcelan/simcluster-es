'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { cierra, comoSeLlama, concurso, dinero, enFrase, primera } from '../../lib/comun/concursos.js'
import { lee } from '../../lib/comun/disenos.js'
import { WEB } from '../../lib/comun/web.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { useParticipa, votos } from '../comun/participa.js'
import { Titular } from '../diseno/Titular.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { Candidatura } from './Candidatura.jsx'
import { Expuesto } from './Expuesto.jsx'
import { Presentarse } from './Presentarse.jsx'
import { Taller } from './Taller.jsx'
import css from './concursos.module.css'

// Un concurso: qué se pide, tu candidatura y la papeleta con todas. Si se escribe, lo tuyo va a la izquierda de la papeleta; si se dibuja, encima, que el taller necesita todo el ancho
export function Concurso({ id }) {
  const c = concurso(id), { g, dentro, todo, ponTodo, falla, pide, manda, falta } = useParticipa('concursos'), [orden, ponOrden] = useState('votos'), [nueva, ponNueva] = useState(null)
  const de = todo?.concursos.find(x => x.id === id), l = de?.candidaturas ?? [], mia = l.find(x => x.mia), cerrado = de && !de.abierto, va = primera(c, l), ids = l.map(x => x.id).sort().join(), { nombre, d } = useMemo(() => dinero(todo?.concursos), [todo])

  const avisos = useAvisosAqui(id).filter(x => !['abierto', 'gana'].includes(x.que)) // eso ya lo dice la página

  // Vienen ordenadas por votos. Si se movieran con cada uno, la candidatura se iría de debajo del dedo
  const [puestos, ponPuestos] = useState([])
  useEffect(() => { ponPuestos((orden === 'votos' ? l : l.toSorted((x, y) => x.t < y.t ? 1 : -1)).map(x => x.id)) }, [ids, orden])
  const vista = useMemo(() => { const m = new Map(l.map(x => [x.id, x])); return puestos.map(p => m.get(p)).filter(Boolean) }, [todo, puestos])

  const cambia = f => ponTodo(t => ({ ...t, concursos: t.concursos.map(x => x.id === id ? { ...x, candidaturas: f(x.candidaturas) } : x) }))
  const presenta = datos => manda('POST', { concurso: id, ...datos }, async r => { ponOrden('nuevas'); await pide(); ponNueva(r.id) })
  const vota = (x, si) => manda('PUT', { id: x.id, voto: si }, () => cambia(l => l.map(y => { const era = y.votada, es = si && y.id === x.id; return { ...y, votada: es, votos: y.votos + es - !!era } })))
  const retira = x => manda('DELETE', { id: x.id }, () => cambia(l => l.filter(y => y.id !== x.id)))
  useEffect(() => { if (nueva) document.getElementById(nueva)?.focus() }, [nueva, puestos])
  const pideVoto = x => 'https://x.com/intent/post?' + new URLSearchParams({ text: `Me presento al concurso de la República del Simcluster para elegir ${enFrase(c)}:\n\n«${comoSeLlama(c, x.texto)}»\n\nSe vota hasta el ${cierra(c)}: ${WEB}/concursos/${id}` })

  const cabeza = <>
    <p><Link href="/concursos">Todos los concursos</Link></p>
    <p className={css.de}>{c.que} {c.gana}</p>
    <p className={css.fecha}>{cerrado ? `Se cerró el ${cierra(c)}.` : `Se cierra el ${cierra(c)} a las 23:59, hora peninsular.`}</p>
  </>
  const ganadora = va && <p className={css.tuya}>Ha ganado «{comoSeLlama(c, va.texto)}»{va.a && `, de @${va.a}`}{va.votos && `, con ${votos(va.votos)}`}.</p>
  const presentada = mia && <p>Te has presentado con «{comoSeLlama(c, mia.texto)}».</p>, enX = mia && <a className="boton" href={pideVoto(mia)} target="_blank" rel="noopener">Pedir el voto en X</a>
  const papeleta = (
    <section className={`hoja ${css.papeleta}`} aria-labelledby="papeleta">
      <div className={css.cabeza}>
        <h2 id="papeleta">{cerrado ? 'Cómo quedó' : 'Papeleta'}</h2>
        {l.length > 1 && <Tramos nombre="Orden" opciones={[['votos', 'Más votadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} />}
      </div>
      <p role="status" className={css.estado}>{falla ? 'No se han podido cargar las candidaturas.' : !todo ? 'Cargando las candidaturas…' : !l.length ? cerrado ? 'No se presentó nadie.' : 'No se ha presentado nadie todavía.' : ''}</p>
      {falla && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
      <ul className={`${css.candidaturas} ${c.taller ? css.dibujadas : ''}`}>{vista.map(x => <Candidatura key={x.id} x={x} c={c} nombre={nombre} dentro={dentro} cerrado={cerrado} gana={cerrado && x.id === va?.id} modera={!!todo.modera} vota={vota} retira={retira} />)}</ul>
    </section>
  )

  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>{c.titulo}</Titular>
      {c.taller ? <>
        <div className={css.sobre}>{cabeza}<Avisos l={avisos} /></div>
        {cerrado ? va && lee(va.texto) && <Expuesto d={lee(va.texto)} de={va} nombre={nombre}>{ganadora}</Expuesto>
          : mia ? <Expuesto d={lee(mia.texto)} de={g} nombre={nombre} guarda>{presentada}{enX}</Expuesto>
          : g === undefined || dentro && !de ? <div className={css.espera} />
          : <Taller key={g?.a} yo={g} dentro={dentro} nombre={nombre} presenta={presenta} falta={falta} />}
        <div className={css.debajo}>{papeleta}</div>
      </> : <div className={css.uno}>
        <div className={css.lado}>
          {cabeza}
          <Avisos l={avisos} />
          {cerrado ? ganadora
            : mia ? <div className={css.tuya}>{presentada}{enX}</div>
            : g === undefined || dentro && !de ? null
            : dentro ? <Presentarse c={c} d={d} presenta={presenta} />
            : <div className={css.tuya}><a className="boton" href="/api/x">Entrar con X</a><p role="status">{falta ?? 'Hace falta para presentarse y para votar.'}</p></div>}
        </div>
        {papeleta}
      </div>}
    </main>
  )
}
