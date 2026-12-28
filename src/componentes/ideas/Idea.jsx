import Link from 'next/link'
import { useState } from 'react'
import { aQueVa } from '../../lib/comun/constitucion.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { firmas } from '../comun/participa.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { Firma } from '../diseno/Firma.jsx'
import css from './ideas.module.css'

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })

const LIBRES = n => 2 - n % 2 // los renglones van de dos en dos, y siempre queda uno para quien llegue

// Un pliego de firmas: a la izquierda, lo que se pide, y a la derecha, los renglones. yo: tu arroba, si puedes firmar. modera: si puedes retirar la de otra persona
export function Idea({ i, yo, modera, firma, retira }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null), [seguro, ponSeguro] = useState(false)
  const haz = async f => { ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  const quien = <><Retrato de={i} width="40" height="50" loading="lazy" /><span><b>@{i.a}</b>{i.k && <span>{i.k}</span>}</span></>, mas = i.firmas - i.ultimas.length

  return (
    <li id={i.id} tabIndex={-1} className={`hoja ${css.idea} ${i.mia ? css.mia : ''}`}>
      <div className={css.pide}>
        <p className={`libro ${css.texto}`}>{i.texto}</p>
        <div className={css.autor}>
          {i.ver ? <Link href={i.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}
          <p>{i.articulo ? <Link href={`/constitucion#${i.articulo}`}>{aQueVa(i.articulo)}</Link> : <span>{ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA}</span>} <time dateTime={i.t}>{dia.format(new Date(i.t))}</time></p>
        </div>
      </div>
      <div className={css.pliego}>
        <p><b>{i.firmas ? firmas(i.firmas) : 'Sin firmas todavía'}</b></p>
        <ul className={css.renglones}>{i.ultimas.map(a => <li key={a}><Firma a={a} tuya={mismaArroba(a, yo)} className={mismaArroba(a, yo) ? css.recien : ''} /></li>)}{mas > 0 && <li className={css.mas}>y {mas} más</li>}{Array.from({ length: LIBRES((mas > 0) + i.ultimas.length) }, (_, n) => <li key={n} aria-hidden="true" />)}</ul>
        <fieldset disabled={ocupado}>
          {!i.mia && (i.firmada
            ? <button className="enlace" type="button" onClick={() => haz(() => firma(i, false))}>Quitar mi firma</button>
            : <button className="boton hueco" type="button" onClick={() => yo ? haz(() => firma(i, true)) : ponDice(<><a href="/api/x">Entra con X</a> para firmar.</>)}>Firmar</button>)}
          {(i.mia || modera) && (seguro
            ? <><button className="enlace" type="button" onClick={() => haz(() => retira(i))}>{i.firmas ? `Sí, retirarla con ${i.firmas === 1 ? 'su firma' : `sus ${i.firmas} firmas`}` : 'Sí, retirarla'}</button><button className="enlace" type="button" onClick={() => ponSeguro(false)}>No</button></>
            : <button className="enlace" type="button" onClick={() => ponSeguro(true)}>Retirar</button>)}
        </fieldset>
        <p role="status" className={css.dice}>{dice}</p>
      </div>
    </li>
  )
}
