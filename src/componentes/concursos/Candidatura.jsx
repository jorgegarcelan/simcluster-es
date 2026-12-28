import Link from 'next/link'
import { useState } from 'react'
import { Retrato } from '../comun/Retrato.jsx'
import css from './concursos.module.css'

// Una papeleta. dentro: si puedes votar. gana: si ha ganado el concurso. modera: si puedes retirar la de otra persona
export function Candidatura({ x, dentro, cerrado, gana, modera, vota, retira }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null), [seguro, ponSeguro] = useState(false)
  const haz = async f => { ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  const quien = <><Retrato de={x} width="40" height="50" loading="lazy" /><span><b>@{x.a}</b>{x.k && <span>{x.k}</span>}</span></>

  return (
    <li id={x.id} tabIndex={-1} className={`${css.papeleta} ${x.mia ? css.mia : ''} ${gana ? css.gana : ''}`}>
      <div className={css.que}>
        {gana && <p className={css.ganadora}>Ha ganado</p>}
        <h2>{x.texto}</h2>
        {x.porque && <p>{x.porque}</p>}
        <div className={css.autor}>{x.ver ? <Link href={x.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}</div>
      </div>
      <fieldset className={css.urna} disabled={ocupado}>
        <p><b>{x.votos}</b> {x.votos === 1 ? 'voto' : 'votos'}</p>
        {!cerrado && !x.mia && <button className={css.votar} type="button" aria-pressed={!!x.votada} aria-label={`${x.votada ? 'Quitar mi voto a' : 'Votar'} «${x.texto}»`} onClick={() => dentro ? haz(() => vota(x, !x.votada)) : ponDice(<><a href="/api/x">Entra con X</a> para votar.</>)}>{x.votada ? 'Tu voto' : 'Votar'}</button>}
        {(x.mia && !cerrado || modera) && (seguro
          ? <><button className="enlace" type="button" onClick={() => haz(() => retira(x))}>{x.votos ? `Sí, con ${x.votos === 1 ? 'su voto' : `sus ${x.votos} votos`}` : 'Sí, retirarla'}</button><button className="enlace" type="button" onClick={() => ponSeguro(false)}>No</button></>
          : <button className="enlace" type="button" onClick={() => ponSeguro(true)}>Retirar</button>)}
      </fieldset>
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}
