import Link from 'next/link'
import { useState } from 'react'
import { aQueVa } from '../../lib/comun/constitucion.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { cuentaIdea, rutaDeIdea } from '../../lib/comun/ideas.js'
import { entraDesde } from '../../lib/comun/vuelta.js'
import { Retira } from '../comun/Retira.jsx'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { Firma } from '../diseno/Firma.jsx'
import { Pliego } from '../diseno/Pliego.jsx'
import vitrina from '../diseno/vitrina.module.css'
import css from './ideas.module.css'

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })

const CABEN = 3 // los renglones de cada pliego. El último es para quien llegue o para decir cuántas firmas más hay

// Un pliego de firmas: lo que pide, quién lo pide y las últimas firmas. grande: la que va primero, con su pliego en una vitrina. abierta: la del enlace por el que se ha llegado. yo: tu arroba, si puedes firmar. i.modera: si puedes retirarla aunque sea de otra persona
export function Idea({ i, yo, grande, abierta, firma, retira }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null), [recien, ponRecien] = useState(false) // recien: si la acabas de firmar. Entonces contarlo es lo que toca, y después queda como un enlace
  const haz = async f => { if (ocupado) return; ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal); return !mal }
  const quien = <><Retrato de={i} width="40" height="50" loading="lazy" /><span><b>@{i.a}</b>{i.k && <span>{i.k}</span>}</span></>, ultimas = i.ultimas.slice(1 - CABEN), mas = i.firmas - ultimas.length

  return (
    <li id={i.id} tabIndex={-1} className={`${css.idea} ${i.mia ? css.mia : ''} ${grande ? css.grande : ''} ${abierta ? css.abierta : ''}`}>
      {grande && <div className={`${vitrina.vitrina} ${css.vitrina}`}><Pliego i={i} className={css.pliego} /></div>}
      <div className={css.dentro}>
        <p className={css.tema}>{i.articulo ? <Link href={`/constitucion#${i.articulo}`}>{aQueVa(i.articulo)}</Link> : <span>{ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA}</span>}<time dateTime={i.t}>{dia.format(new Date(i.t))}</time></p>
        <p className={`libro ${css.texto}`}>{i.texto}</p>
        <div className={css.autor}>{i.ver ? <Link href={i.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}</div>
        <ul className={grande ? 'oculto' : css.renglones} aria-label="Las últimas firmas">
          {ultimas.map(a => <li key={a}><Firma a={a} tuya={mismaArroba(a, yo)} className={mismaArroba(a, yo) ? css.recien : ''} /></li>)}
          {mas > 0 && <li className={css.mas}>y {mas} más</li>}
          {Array.from({ length: CABEN - ultimas.length - (mas > 0) }, (_, n) => <li key={n} aria-hidden="true" />)}
        </ul>
        <div className={css.pie}>
          <p><b>{i.firmas}</b> {i.firmas === 1 ? 'firma' : 'firmas'}</p>
          <fieldset aria-disabled={ocupado}>
            {(i.mia || i.modera) && <Retira retira={() => haz(() => retira(i))}>{i.firmas ? `Sí, retirarla con ${i.firmas === 1 ? 'su firma' : `sus ${i.firmas} firmas`}` : 'Sí, retirarla'}</Retira>}
            {(i.mia || i.firmada) && <a className={i.mia || recien ? 'boton hueco' : 'enlace'} href={cuentaIdea(i)} target="_blank" rel="noopener">{i.mia ? 'Pedir firmas en X' : 'Contarlo en X'}</a>}
            {!i.mia && (i.firmada
              ? <button className="enlace" type="button" onClick={() => haz(() => firma(i, false))}>Quitar mi firma</button>
              : <button className="boton hueco" type="button" onClick={() => yo ? haz(() => firma(i, true)).then(ponRecien) : ponDice(<><a href={entraDesde(rutaDeIdea(i.id))}>Entra con X</a> para firmar.</>)}>Firmar</button>)}
          </fieldset>
        </div>
        <p role="status" className={css.dice}>{dice}</p>
      </div>
    </li>
  )
}
