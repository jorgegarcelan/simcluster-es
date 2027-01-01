import Link from 'next/link'
import { useState } from 'react'
import { esDinero, laEnsena, rutaDe } from '../../lib/comun/concursos.js'
import { entraDesde } from '../../lib/comun/vuelta.js'
import { Dinero } from '../comun/Dinero.jsx'
import { Retira } from '../comun/Retira.jsx'
import { Retrato } from '../comun/Retrato.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Galeria } from './Galeria.jsx'
import css from './concursos.module.css'

// Un renglón de la papeleta, con su casilla y sus imágenes. Si no lleva ninguna y el concurso es el del dinero, va una moneda con el nombre. c: el concurso. dentro: si puedes votar. Si el concurso está aplazado no hay casilla, menos la que ya lleva tu equis. gana: si ha ganado el concurso. x.modera: si puedes retirarla aunque sea de otra persona
export function Candidatura({ x, c, dentro, cerrado, gana, vota, retira }) {
  const [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(null)
  const haz = async f => { if (ocupado) return; ponOcupado(true); ponDice(null); const mal = await f(); ponOcupado(false); if (mal) ponDice(mal) }
  const quien = <><Retrato de={x} width="40" height="50" loading="lazy" /><span><b>@{x.a}</b>{x.k && <span>{x.k}</span>}</span></>
  const equis = <svg viewBox="0 0 56 56" aria-hidden="true"><path d="M7 11C20 21 34 36 51 47" /><path d="M48 5C36 18 21 33 6 53" /></svg>

  return (
    <li id={x.id} tabIndex={-1} className={`${css.candidatura} ${x.mia ? css.mia : ''}`}>
      <div>
        {gana && <Lacre className={css.gano} />}
        {!cerrado && !c.espera && !x.mia && <button className={css.votar} type="button" aria-disabled={ocupado} aria-pressed={!!x.votada} aria-label={`${x.votada ? 'Quitar mi voto a' : 'Votar'} «${x.texto}»`} onClick={() => dentro ? haz(() => vota(x, !x.votada)) : ponDice(<><a href={entraDesde(rutaDe(c, x))}>Entra con X</a> para votar.</>)}>
          {equis}{x.votada ? 'Tu voto' : 'Votar'}
        </button>}
        {c.espera && x.votada && <p className={`${css.votar} ${css.puesto}`}>{equis}Tu voto</p>}
      </div>
      <div className={css.que}>
        {gana && <p className={css.ganadora}>Ha ganado</p>}
        <h3>{x.texto}</h3>
        {x.porque && <p className={css.porque}>{x.porque}</p>}
        <div className={css.autor}>{x.ver ? <Link href={x.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}</div>
      </div>
      {!x.imagenes && esDinero(c) && <Dinero x={x} className={css.moneda} />}
      <p className={css.cuenta}><b>{x.votos}</b> {x.votos === 1 ? 'voto' : 'votos'}</p>
      {x.imagenes && <div className={css.imagenes}><Galeria x={x} /></div>}
      {(!cerrado || x.modera) && <fieldset className={css.manejo} aria-disabled={ocupado}>{!x.mia && !cerrado && <a className="enlace" href={laEnsena(c, x)} target="_blank" rel="noopener" aria-label={`Enseñar «${x.texto}» en X`}>Enseñarla en X</a>}{(x.mia || x.modera) && <Retira retira={() => haz(() => retira(x))}>{x.votos ? `Sí, con ${x.votos === 1 ? 'su voto' : `sus ${x.votos} votos`}` : 'Sí, retirarla'}</Retira>}</fieldset>}
      <p role="status" className={css.dice}>{dice}</p>
    </li>
  )
}
