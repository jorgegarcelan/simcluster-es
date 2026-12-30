import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { llano } from '../../lib/comun/textoDeIdea.js'
import { fallo, manda } from '../comun/participa.js'
import { Retira } from '../comun/Retira.jsx'
import { Retrato } from '../comun/Retrato.jsx'
import { Icono } from '../diseno/Icono.jsx'
import css from './panel.module.css'

const madrid = mas => new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', ...mas }), DIA = madrid({ day: 'numeric', month: 'long' }), HORA = madrid({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
export const nuevas = (x, y) => x.t < y.t ? 1 : -1
// Si lo que se busca está en alguno de esos textos, sin mirar tildes ni mayúsculas. Con arroba delante, solo en la arroba
export const esta = (busca, a, ...textos) => { const t = llano(busca.trim()); return t[0] === '@' ? `@${llano(a)}`.includes(t) : [a, ...textos].some(x => x && llano(x).includes(t)) }

// Un botón que pregunta antes. que: lo que hace, si no es retirar. haz: devuelve lo que ha pasado si algo va mal. children: lo que dice al preguntar
export function Confirma({ que, haz, children }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null)
  const si = async () => { if (ocupado) return; ponOcupado(true); ponDice(null); const mal = await haz(); ponOcupado(false); if (mal) ponDice(mal) }
  return <><fieldset aria-disabled={ocupado}><Retira que={que} retira={si}>{children}</Retira></fieldset><p role="status" className={css.dice}>{dice}</p></>
}

// El título de una tarjeta, con su icono
export const Titulo = ({ id, icono, children }) => <h2 id={id}><Icono de={icono} /><span>{children}</span></h2>

// Lo que ha llegado desde la última vez que se miró
export const Nueva = () => <b className={css.nueva}>Nueva</b>

// Una idea o una candidatura, en su tarjeta, con quién la ha hecho. En la ficha de alguien va en un renglón. tema: a qué va, si hace falta decirlo. n: cuántos apoyos tiene, y apoyos, cómo se llaman. suya: si ya se sabe de quién es, y no hay que decirlo. nueva: si ha llegado desde la última vez que se miró. si: lo que dice al confirmar que se retira. retira: devuelve lo que ha pasado si algo va mal, y no está si no se puede
export function Cosa({ x, tema, n, apoyos, suya, nueva, si, retira, children }) {
  const t = new Date(x.t)
  return (
    <li className={suya ? undefined : 'hoja'}>
      {!suya && <div className={css.deQuien}><Retrato de={x} width="40" height="50" loading="lazy" /><p><Link href={`/administracion/personas/${x.n}`} prefetch={false}>@{x.a}</Link>{nueva && <Nueva />}{x.k && <span>{x.k}</span>}</p></div>}
      <p className={css.apoyos}><b>{n}</b> {apoyos}</p>
      <div className={css.que}>{children}</div>
      <div className={css.pie}><p>{tema && `${tema}, `}<time dateTime={x.t}>{DIA.format(t)} a las {HORA.format(t)}</time></p>{retira && <Confirma haz={() => retira(x)}>{si}</Confirma>}</div>
    </li>
  )
}

// Para hacer algo con un renglón y decir que está hecho. ruta y metodo: a dónde se manda. pide: vuelve a cargar la lista. El renglón desaparece con su botón, así que el foco va al aviso
export function useHaz(ruta, metodo, pide) {
  const [dice, ponDice] = useState(null), aviso = useRef(null)
  useEffect(() => { if (dice) aviso.current.focus() }, [dice])
  const haz = async (datos, hecho) => { const [ok, r] = await manda(ruta, metodo, datos); if (!ok) return fallo(r); ponDice({ hecho }); await pide() }
  return [haz, <p ref={aviso} tabIndex={-1} role="status" className={css.aviso}>{dice?.hecho}</p>]
}

export function useRetira(ruta, pide) { const [haz, aviso] = useHaz(ruta, 'DELETE', pide); return [(x, hecho) => haz({ id: x.id }, hecho), aviso] }

// Un campo para buscar. nombre: por qué se puede buscar
export const Lupa = ({ nombre, vale, pon }) => (
  <div className={css.lupa}>
    <Icono de="busca" />
    <input type="text" aria-label={nombre} placeholder={nombre} enterKeyHint="search" autoComplete="off" autoCapitalize="none" spellCheck={false} value={vale} onChange={e => pon(e.target.value)} />
  </div>
)
// El buscador y lo demás que se elige encima de la lista
export const Filtros = ({ nombre = 'Texto o arroba', busca, pon, children }) => <div className={css.filtros}><Lupa nombre={nombre} vale={busca} pon={pon} />{children}</div>
