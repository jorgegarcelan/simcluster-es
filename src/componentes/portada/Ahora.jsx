import Link from 'next/link'
import { embajada, sitio } from '../../lib/comun/embajadas.js'
import { boletin, cuando, diaDe, num, numero } from '../../lib/comun/panel.js'
import { Mancheta } from '../boletin/Mancheta.jsx'
import bos from '../boletin/boletin.module.css'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { Va } from '../panel/piezas.jsx'
import css from './ahora.module.css'

const FOTOS = 40, FILA = 10, NOTICIAS = 4
// Qué cuenta cada cosa, y a dónde lleva
const FRASES = {
  alta: ({ quien: { p, e, k } }) => <>se empadrona{sitio(p, e) && ` en ${sitio(p, e)}`}{k && ` como ${k}`}.</>,
  embajada: ({ e }) => <>abre la <Va a="/embajadas">embajada en {embajada(e)}</Va>.</>,
  candidatura: ({ texto, concurso }) => <>presenta <Va a={`/concursos/${concurso}`}>«{texto}»</Va> a concurso.</>,
  idea: ({ texto, articulo }) => <>propone {articulo ? 'cambiar la Constitución' : 'una idea'}: <Va a="/ideas">«{texto}»</Va></>,
}

// Lo último de cada clase y, si faltan, lo que siga. Si no, un día con muchas altas no se vería nada más
const variado = l => { const una = [...new Map(l.toReversed().map(x => [x.que, x])).values()], elegidas = new Set([...una, ...l].slice(0, NOTICIAS)); return l.filter(x => elegidas.has(x)) }
// Quién hay y qué está pasando
// pais: lo que contesta /api/panel. ideas y concursos: null mientras llegan. g: quién eres, si has entrado
export function Ahora({ pais, ideas, concursos, g }) {
  if (!pais || !ideas || !concursos) return <section className={`noche ${css.ahora}`} aria-hidden="true" />
  const { gente, embajadas } = pais, n = gente.length, ahora = Date.now(); if (!n) return null
  const hoy = gente.filter(x => x.t && diaDe(x.t) === diaDe(ahora)).length, u = gente.at(-1), l = variado(boletin({ gente, embajadas, ideas }, concursos, Infinity))
  const sitios = n + !g, caben = Math.min(FOTOS, sitios < FILA ? sitios : sitios - sitios % FILA) - !g // filas enteras
  return (
    <section className={`noche ${css.ahora}`}>
      <div className={css.gente}>
        <h2>{n === 1 ? 'Ya hay una persona' : `Ya somos ${num(n)}`}</h2>
        <p>{hoy > 1 ? `Hoy han llegado ${num(hoy)} personas. ` : ''}{n > 1 && 'La última, '}<Va a={u.ver}>@{u.a}</Va>{sitio(u.p, u.e) && `, vive en ${sitio(u.p, u.e)}`}{u.k ? ` y es ${u.k}` : ''}.</p>
        <ul>
          {!g && <li className={css.libre}><a href="/api/x"><span className="oculto">Entrar con X para salir aquí: </span>Tu foto</a></li>}
          {gente.toReversed().slice(0, caben).map(x => <li key={x.a} className={mismaArroba(x.a, g?.a) ? css.mia : ''}><Va a={x.ver} title={`@${x.a}${x.k ? `, ${x.k}` : ''}`} aria-label={`@${x.a}${x.k ? `, ${x.k}` : ''}`}><Retrato de={x} width="64" height="80" loading="lazy" /></Va></li>)}
        </ul>
        <Link className="boton hueco" href="/gente">Ver a toda la gente</Link>
      </div>
      <article className={`${bos.numero} ${css.bos}`} aria-label="Lo último del BOS">
        <Mancheta n={numero(ahora)} t={new Date(ahora).toISOString()} titular="h2" />
        <ol>{l.map(x => <li key={x.id} className={bos.conFoto}>
          <Retrato de={x.quien} width="32" height="40" loading="lazy" />
          <p>{x.quien.ver ? <Va a={x.quien.ver}>@{x.quien.a}</Va> : <b>@{x.quien.a}</b>} {FRASES[x.que](x)} <time dateTime={x.t}>{cuando(x.t, ahora)}</time></p>
        </li>)}</ol>
        <p><Link href="/boletin">Leer el número de hoy</Link></p>
      </article>
    </section>
  )
}
