import Link from 'next/link'
import { useState } from 'react'
import { aQueVa } from '../../lib/comun/constitucion.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { Retira } from '../comun/Retira.jsx'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { Firma } from '../diseno/Firma.jsx'
import css from './ideas.module.css'

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })

const CABEN = 3 // los renglones de cada pliego. El último es para quien llegue o para decir cuántas firmas más hay

// Un pliego de firmas: quién lo pide, lo que pide y las últimas firmas. yo: tu arroba, si puedes firmar. i.modera: si puedes retirarla aunque sea de otra persona
export function Idea({ i, yo, firma, retira }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null)
  const haz = async f => { if (ocupado) return; ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  const quien = <><Retrato de={i} width="40" height="50" loading="lazy" /><span><b>@{i.a}</b>{i.k && <span>{i.k}</span>}</span></>, ultimas = i.ultimas.slice(1 - CABEN), mas = i.firmas - ultimas.length

  return (
    <li id={i.id} tabIndex={-1} className={`${css.idea} ${i.mia ? css.mia : ''}`}>
      <div className={css.autor}>{i.ver ? <Link href={i.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}<time dateTime={i.t}>{dia.format(new Date(i.t))}</time></div>
      <p className={`libro ${css.texto}`}>{i.texto}</p>
      <p className={css.tema}>{i.articulo ? <Link href={`/constitucion#${i.articulo}`}>{aQueVa(i.articulo)}</Link> : ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA}</p>
      <ul className={css.renglones} aria-label="Las últimas firmas">
        {ultimas.map(a => <li key={a}><Firma a={a} tuya={mismaArroba(a, yo)} className={mismaArroba(a, yo) ? css.recien : ''} /></li>)}
        {mas > 0 && <li className={css.mas}>y {mas} más</li>}
        {Array.from({ length: CABEN - ultimas.length - (mas > 0) }, (_, n) => <li key={n} aria-hidden="true" />)}
      </ul>
      <div className={css.pie}>
        <p><b>{i.firmas}</b> {i.firmas === 1 ? 'firma' : 'firmas'}</p>
        <fieldset aria-disabled={ocupado}>
          {(i.mia || i.modera) && <Retira retira={() => haz(() => retira(i))}>{i.firmas ? `Sí, retirarla con ${i.firmas === 1 ? 'su firma' : `sus ${i.firmas} firmas`}` : 'Sí, retirarla'}</Retira>}
          {!i.mia && (i.firmada
            ? <button className="enlace" type="button" onClick={() => haz(() => firma(i, false))}>Quitar mi firma</button>
            : <button className="boton hueco" type="button" onClick={() => yo ? haz(() => firma(i, true)) : ponDice(<><a href="/api/x">Entra con X</a> para firmar.</>)}>Firmar</button>)}
        </fieldset>
      </div>
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}
