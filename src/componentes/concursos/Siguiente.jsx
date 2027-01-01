import Link from 'next/link'
import { useEffect, useState } from 'react'
import { loPedido, loQueFalta, pedidos, peticion, PIDE } from '../../lib/comun/concursos.js'
import { pega } from '../../lib/comun/textoDeIdea.js'
import { WEB } from '../../lib/comun/web.js'
import { firmas, useBorrador, useParticipa } from '../comun/participa.js'
import { Retira } from '../comun/Retira.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { Icono } from '../diseno/Icono.jsx'
import panel from '../panel/panel.module.css'
import css from './concursos.module.css'

const ICONOS = { 'El lema del país': 'lema', 'La televisión pública': 'tele', 'El diario en papel': 'boletin', 'El periódico digital': 'codigo' }

const enX = i => 'https://x.com/intent/post?' + new URLSearchParams({ text: `Quiero que la República del Simcluster abra este concurso:\n\n«${loPedido(i.texto)}»\n\nSe firma aquí: ${WEB}/concursos#siguiente` })

// Qué concurso se abre después. Cada petición es una idea de la etapa «concursos», así que se firma, se retira y se modera como las de /ideas
export function Siguiente() {
  const { g, dentro, todo, ponTodo, falla, pide, manda, falta } = useParticipa('ideas'), [nueva, ponNueva] = useState(null), { l, libres } = pedidos(todo?.ideas ?? [])
  // Se ordenan al llegar o al irse una. Si se movieran con cada firma, el botón se iría de debajo del dedo
  const [puestos, ponPuestos] = useState([]), ids = l.map(i => i.id).sort().join()
  useEffect(() => { ponPuestos(l.map(i => i.id)) }, [ids])
  useEffect(() => { const e = nueva && document.getElementById(nueva); if (e) { e.focus(); ponNueva(null) } }, [nueva, puestos])

  const cambia = (id, f) => ponTodo(t => ({ ...t, ideas: t.ideas.flatMap(i => i.id === id ? f(i) : [i]) }))
  const propone = async (t, vacia) => { const mal = await manda('POST', { texto: peticion(t), etapa: 'concursos' }, async ({ id }) => { vacia?.(); await pide(); ponNueva(id) }); if (mal) pide(); return mal } // si se ha adelantado alguien, que se vea la suya
  const firma = (i, si) => manda('PUT', { id: i.id, firma: si }, () => cambia(i.id, x => [{ ...x, firmada: si, firmas: x.firmas + (si ? 1 : -1), ultimas: [...x.ultimas.filter(a => !mismaArroba(a, g.a)), ...(si ? [g.a] : [])] }]))
  const retira = i => manda('DELETE', { id: i.id }, () => cambia(i.id, () => []))

  return (
    <section id="siguiente" className={css.siguiente} aria-labelledby="cual">
      <div className={panel.rotulo}><h2 id="cual">¿Cuál abrimos después?</h2><p>Para elegir el siguiente se miran las firmas.</p></div>
      <div className={css.lista}>
        {!todo && <p role="status">{falla ? 'No se han podido cargar los que se piden.' : 'Cargando los que se piden…'} {falla && <button className="enlace" type="button" onClick={pide}>Probar otra vez</button>}</p>}
        {todo && puestos.length > 0 && <ul className={css.pedidos}>{puestos.map(id => l.find(i => i.id === id)).filter(Boolean).map(i => <Pedido key={i.id} i={i} dentro={dentro} firma={firma} retira={retira} />)}</ul>}
        {todo && libres.length > 0 && <><p id="libres">{l.length ? 'Estos no los ha pedido nadie todavía:' : 'No se ha pedido ninguno todavía. Se nos ocurren estos:'}</p><ul className={css.libres} aria-labelledby="libres">{libres.map(d => <Libre key={d} d={d} dentro={dentro} propone={propone} />)}</ul></>}
        {g !== undefined && <div className={css.otro}>{dentro ? <Pedir propone={propone} /> : <><h3>¿Falta alguno?</h3><p role="status">{falta ?? 'Entra con X para pedirlo y para firmar los demás.'}</p><a className="boton" href="/api/x">Entrar con X</a></>}</div>}
      </div>
    </section>
  )
}

// Un botón que tarda: mientras, no hace nada, y si va mal, lo dice
function useHaz() {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null)
  return { ocupado, dice, ponDice, haz: async f => { if (ocupado) return; ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) } }
}
const entra = para => <><a href="/api/x">Entra con X</a> para {para}.</>

// Uno que ya ha pedido alguien
export function Pedido({ i, dentro, firma, retira }) {
  const { ocupado, dice, ponDice, haz } = useHaz(), que = loPedido(i.texto)
  return (
    <li id={i.id} tabIndex={-1} className={i.mia ? css.mia : ''}>
      <Icono de={ICONOS[que] ?? 'concursos'} />
      <div>
        <h3>{que}</h3>
        <p>{i.mia ? 'Lo pides tú' : <>Lo pide {i.ver ? <Link href={i.ver} prefetch={false}>@{i.a}</Link> : `@${i.a}`}</>}{i.firmas > 0 && `, con ${firmas(i.firmas)}`}.</p>
      </div>
      <fieldset aria-disabled={ocupado}>
        {(i.mia || i.firmada) && <a className={i.mia ? 'boton hueco' : 'enlace'} href={enX(i)} target="_blank" rel="noopener" aria-label={`Pedir firmas en X para «${que}»`}>Pedir firmas en X</a>}
        {!i.mia && (i.firmada
          ? <button className="enlace" type="button" aria-label={`Quitar mi firma de «${que}»`} onClick={() => haz(() => firma(i, false))}>Quitar mi firma</button>
          : <button className="boton hueco" type="button" aria-label={`Firmar «${que}»`} onClick={() => dentro ? haz(() => firma(i, true)) : ponDice(entra('firmar'))}>Firmar</button>)}
        {(i.mia || i.modera) && <Retira retira={() => haz(() => retira(i))}>{i.firmas ? `Sí, con ${i.firmas === 1 ? 'su firma' : `sus ${i.firmas} firmas`}` : 'Sí, retirarla'}</Retira>}
      </fieldset>
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}

// Uno que hemos pensado nosotros. Quien lo pide lo pone a firmar con su arroba
function Libre({ d, dentro, propone }) {
  const { ocupado, dice, ponDice, haz } = useHaz()
  return (
    <li>
      <Icono de={ICONOS[d] ?? 'concursos'} />
      <h3>{d}</h3>
      <fieldset aria-disabled={ocupado}><button className="boton hueco" type="button" aria-label={`Pedir «${d}»`} onClick={() => dentro ? haz(() => propone(d)) : ponDice(entra('pedirlo'))}>Pedirlo</button></fieldset>
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}

function Pedir({ propone }) {
  const [texto, ponTexto] = useBorrador('concurso'), [mal, ponMal] = useState(''), [ocupado, ponOcupado] = useState(false)
  const manda = async e => {
    e.preventDefault(); const no = pega(loQueFalta(texto), PIDE); if (no) return ponMal(no)
    ponOcupado(true); ponMal(''); const fallo = await propone(texto, () => ponTexto('')); ponOcupado(false); if (fallo) ponMal(fallo)
  }
  return (
    <form className={css.pedir} noValidate onSubmit={manda}>
      <label htmlFor="falta">¿Falta alguno? Un concurso para…</label>
      <input id="falta" type="text" value={texto} placeholder="el himno" autoComplete="off" aria-describedby="falta-dice" onChange={e => { ponTexto(e.target.value); ponMal('') }} />
      <button className="boton" disabled={ocupado}>Pedirlo</button>
      <p id="falta-dice" role="status" className={mal ? 'mal' : ''}>{mal || 'Sale con tu arroba. Cuenta como una de tus tres ideas del día.'}</p>
    </form>
  )
}
