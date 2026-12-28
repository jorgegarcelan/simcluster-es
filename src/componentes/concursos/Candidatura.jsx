import Link from 'next/link'
import { useMemo, useState } from 'react'
import { comoSeLlama } from '../../lib/comun/concursos.js'
import { lee } from '../../lib/comun/disenos.js'
import { Billete, Moneda } from '../comun/Dinero.jsx'
import { Retrato } from '../comun/Retrato.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import css from './concursos.module.css'

// Un renglón de la papeleta, con su casilla. Si lo que se presenta es un diseño, encima van el billete y la moneda. nombre: cómo se llama la moneda. dentro: si puedes votar. gana: si ha ganado el concurso. modera: si puedes retirar la de otra persona
export function Candidatura({ x, c, nombre, dentro, cerrado, gana, modera, vota, retira }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null), [seguro, ponSeguro] = useState(false), d = useMemo(() => c.taller ? lee(x.texto) : null, [c, x.texto]), texto = comoSeLlama(c, x.texto)
  const haz = async f => { ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  const quien = <><Retrato de={x} width="40" height="50" loading="lazy" /><span><b>@{x.a}</b>{x.k && <span>{x.k}</span>}</span></>

  return (
    <li id={x.id} tabIndex={-1} className={`${css.candidatura} ${x.mia ? css.mia : ''}`}>
      {d && <Billete d={d} nombre={nombre} de={x} className={css.billete} />}
      <div>
        {gana && <Lacre className={css.gano} />}
        {!cerrado && !x.mia && <button className={css.votar} type="button" disabled={ocupado} aria-pressed={!!x.votada} aria-label={`${x.votada ? 'Quitar mi voto a' : 'Votar'} «${texto}»`} onClick={() => dentro ? haz(() => vota(x, !x.votada)) : ponDice(<><a href="/api/x">Entra con X</a> para votar.</>)}>
          <svg viewBox="0 0 56 56" aria-hidden="true"><path d="M7 11C20 21 34 36 51 47" /><path d="M48 5C36 18 21 33 6 53" /></svg>
          {x.votada ? 'Tu voto' : 'Votar'}
        </button>}
      </div>
      <div className={css.que}>
        {gana && <p className={css.ganadora}>Ha ganado</p>}
        <h3>{texto}</h3>
        {x.porque && <p className={css.porque}>{x.porque}</p>}
        <div className={css.autor}>{x.ver ? <Link href={x.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}</div>
      </div>
      {d && <Moneda d={d} nombre={nombre} className={css.moneda} />}
      <p className={css.cuenta}><b>{x.votos}</b> {x.votos === 1 ? 'voto' : 'votos'}</p>
      {(x.mia && !cerrado || modera) && <fieldset className={css.manejo} disabled={ocupado}>{seguro
        ? <><button className="enlace" type="button" onClick={() => haz(() => retira(x))}>{x.votos ? `Sí, con ${x.votos === 1 ? 'su voto' : `sus ${x.votos} votos`}` : 'Sí, retirarla'}</button><button className="enlace" type="button" onClick={() => ponSeguro(false)}>No</button></>
        : <button className="enlace" type="button" onClick={() => ponSeguro(true)}>Retirar</button>}</fieldset>}
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}
