'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { abre, cierra, concurso, cuandoSeVota, pideElVoto, primera, quedan, rutaDe, sePresenta } from '../../lib/comun/concursos.js'
import { entraDesde } from '../../lib/comun/vuelta.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { useParticipa, votos } from '../comun/participa.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import panel from '../panel/panel.module.css'
import { Bases } from './Bases.jsx'
import { Candidatura } from './Candidatura.jsx'
import { Presentarse } from './Presentarse.jsx'
import css from './concursos.module.css'

// Un concurso: a la izquierda, qué se pide y tu candidatura; a la derecha, la papeleta con todas. En el móvil la papeleta va antes que el formulario, porque vota mucha más gente de la que se presenta. Debajo, mientras está abierto, sus bases
// mira: la candidatura por la que se abre, si se llega por el enlace de quien pide el voto
export function Concurso({ id, mira }) {
  const { g, dentro, todo, ponTodo, falla, pide, manda, falta } = useParticipa('concursos'), c = concurso(id, todo?.concursos), [orden, ponOrden] = useState('votos'), [nueva, ponNueva] = useState(mira)
  const de = todo?.concursos.find(x => x.id === id), l = de?.candidaturas ?? [], mia = l.find(x => x.mia), cerrado = de && !de.abierto, va = primera(c, l), ids = l.map(x => x.id).sort().join(), dias = de && !cerrado && quedan(c.espera ? c.desde : c.hasta)

  const avisos = useAvisosAqui(id).filter(x => !['abierto', 'gana'].includes(x.que)) // eso ya lo dice la página

  // Vienen ordenadas por votos. Si se movieran con cada uno, la candidatura se iría de debajo del dedo
  const [puestos, ponPuestos] = useState([])
  useEffect(() => { ponPuestos((orden === 'votos' ? l : l.toSorted((x, y) => x.t < y.t ? 1 : -1)).map(x => x.id)) }, [ids, orden])
  const vista = useMemo(() => { const m = new Map(l.map(x => [x.id, x])); return puestos.map(p => m.get(p)).filter(Boolean) }, [todo, puestos])

  const cambia = f => ponTodo(t => ({ ...t, concursos: t.concursos.map(x => x.id === id ? { ...x, candidaturas: f(x.candidaturas) } : x) }))
  const presenta = datos => manda('POST', { concurso: id, ...datos }, async r => { ponOrden('nuevas'); await pide(); ponNueva(r.id) })
  const vota = (x, si) => manda('PUT', { id: x.id, voto: si }, () => cambia(l => l.map(y => { const era = y.votada, es = si && y.id === x.id; return { ...y, votada: es, votos: y.votos + es - !!era } })))
  const retira = x => manda('DELETE', { id: x.id }, () => cambia(l => l.filter(y => y.id !== x.id)))
  // A donde lleva el enlace se va cuando ya está todo puesto: antes, el formulario no existe y la papeleta se mueve al llegar las candidaturas
  useEffect(() => { const a = location.hash.slice(1); if (a === 'papeleta' || a === 'presentarse') ponNueva(a) }, [])
  useEffect(() => { const e = nueva && todo && puestos.length === l.length && document.getElementById(nueva); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView(); ponNueva(null) } }, [nueva, puestos, todo, g])

  const enX = mia && <a className="boton" href={pideElVoto(c, mia)} target="_blank" rel="noopener">Pedir el voto en X</a>
  const papeleta = (
    <section key="papeleta" id="papeleta" tabIndex={-1} className={`hoja ${css.papeleta}`} data-aplazado={c.espera && c.aplazado ? '' : undefined} aria-labelledby="casillas">
      <div className={css.cabeza}>
        <h2 id="casillas">{cerrado ? 'Cómo quedó' : 'Papeleta'}</h2>
        {c.espera && c.aplazado && <p className="tampon">Aplazado</p>}
        {l.length > 1 && <Tramos nombre="Orden" opciones={[['votos', 'Más votadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} />}
      </div>
      <p role="status" className={css.estado}>{falla ? 'No se han podido cargar las candidaturas.' : !todo ? 'Cargando las candidaturas…' : !l.length ? cerrado ? 'No se presentó nadie.' : sePresenta(c) ? 'No se ha presentado nadie todavía.' : `Las candidaturas se presentan desde el ${abre(c)}.` : mira && !l.some(x => x.id === mira) ? 'La candidatura de ese enlace ya no está.' : ''}</p>
      {falla && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}
      {todo && !l.length && !cerrado && <div className={css.primera} aria-hidden="true"><i /><p className="lapiz">Aquí, la tuya</p></div>}
      <ul className={css.candidaturas}>{vista.map(x => <Candidatura key={x.id} x={x} c={c} dentro={dentro} cerrado={cerrado} gana={cerrado && x.id === va?.id} vota={vota} retira={retira} />)}</ul>
    </section>
  )

  const lado = (
    <div key="lado" className={css.lado}><div>
      <Avisos l={avisos} />
      {cerrado ? null
        : mia ? <section className={`${panel.tarjeta} ${css.tuya}`} aria-label="Tu candidatura"><p>Te has presentado con «{mia.texto}».</p>{enX}</section>
        : g === undefined || !de && (dentro || !falla) || !sePresenta(c) ? null
        : dentro ? <Presentarse c={c} yo={g} presenta={presenta} />
        : <section id="presentarse" tabIndex={-1} className={`${panel.tarjeta} ${css.tuya}`} aria-label="Entrar"><p role="status">{falta ?? (c.espera ? 'Para presentarte hace falta entrar con X.' : 'Para presentarte y para votar hace falta entrar con X.')}</p><a className="boton" href={entraDesde(mira ? rutaDe(c, { id: mira }) : `/concursos/${id}`)}>Entrar con X</a></section>}
    </div></div>
  )

  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="participa" titulo={c.titulo} dice={<Link href="/concursos">Todos los concursos</Link>} />
      <div className={css.uno}>
        <section className={panel.tarjeta} aria-label="De qué va">
          <p className={`libro ${css.pide}`}>{c.que} {c.gana}</p>
          {c.fuente && <p className={css.abajo}><a href={c.fuente.url}>{c.fuente.dice}</a></p>}
          {cerrado && va && <p className={css.ganadora}>Ha ganado «{va.texto}»{va.a && `, de @${va.a}`}{va.votos && `, con ${votos(va.votos)}`}.</p>}
          <div className={css.plazo}>
            {dias > 0 && <b aria-hidden="true">{dias}</b>}
            <p>{dias > 0 && <><span className="oculto">Faltan {dias} </span>{dias === 1 ? 'día' : 'días'}. </>}{!de ? ' ' : cerrado ? `Se cerró el ${cierra(c)}.` : `${c.espera ? `${cuandoSeVota(c)} ` : ''}Se cierra el ${cierra(c)} a las 23:59, hora peninsular.`}</p>
          </div>
          {c.espera && c.aplazado && <p>Las candidaturas y los votos que ya hay siguen contando.{sePresenta(c) && ' Mientras tanto te puedes presentar o retirar la tuya, pero no votar.'}</p>}
          {!cerrado && <div className={css.botones}>{de && !mia && sePresenta(c) && <a className={`boton hueco ${css.baja}`} href="#presentarse">Presentarse</a>}<a className="boton hueco" href="#bases">{c.plantillas ? 'Reglas y plantillas' : 'Leer las reglas'}</a></div>}
        </section>
        {mia ? [lado, papeleta] : [papeleta, lado]}
      </div>
      {!cerrado && <Bases c={c} />}
    </main>
  )
}
