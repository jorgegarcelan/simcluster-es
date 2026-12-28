import Link from 'next/link'
import { useState } from 'react'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { firmas } from '../comun/participa.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import css from './ideas.module.css'

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })

// Un pliego de firmas. yo: tu arroba, si puedes firmar. modera: si puedes retirar la de otra persona
export function Idea({ i, yo, modera, firma, retira }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null), [seguro, ponSeguro] = useState(false)
  const haz = async f => { ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  const quien = <><Retrato de={i} width="40" height="50" loading="lazy" /><span><b>@{i.a}</b>{i.k && <span>{i.k}</span>}</span></>, mas = i.firmas - i.ultimas.length

  return (
    <li id={i.id} tabIndex={-1} className={`${css.idea} ${i.mia ? css.mia : ''}`}>
      <p className={css.texto}>{i.texto}</p>
      <div className={css.autor}>
        {i.ver ? <Link href={i.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}
        <p><span>{ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA}</span> <time dateTime={i.t}>{dia.format(new Date(i.t))}</time></p>
      </div>
      <div className={css.pliego}>
        <p className={css.firmas}><b>{i.firmas ? firmas(i.firmas) : 'Sin firmas todavía'}</b>{i.ultimas.map(a => <span key={a} className={mismaArroba(a, yo) ? css.tuya : ''}>{a}</span>)}{mas > 0 && <small>y {mas} más</small>}</p>
        <fieldset disabled={ocupado}>
          {!i.mia && (i.firmada
            ? <button className="enlace" type="button" onClick={() => haz(() => firma(i, false))}>Quitar mi firma</button>
            : <button className={css.firmar} type="button" onClick={() => yo ? haz(() => firma(i, true)) : ponDice(<><a href="/api/x">Entra con X</a> para firmar.</>)}>Firmar</button>)}
          {(i.mia || modera) && (seguro
            ? <><button className="enlace" type="button" onClick={() => haz(() => retira(i))}>{i.firmas ? `Sí, retirarla con ${i.firmas === 1 ? 'su firma' : `sus ${i.firmas} firmas`}` : 'Sí, retirarla'}</button><button className="enlace" type="button" onClick={() => ponSeguro(false)}>No</button></>
            : <button className="enlace" type="button" onClick={() => ponSeguro(true)}>Retirar</button>)}
        </fieldset>
      </div>
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}
