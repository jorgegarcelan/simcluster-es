import { Retrato } from '../comun/Retrato.jsx'
import { nombre } from './provinciasDelMapa.js'
import css from './censo.module.css'

const CABEN = 4, varias = (n, una, otras) => n === 1 ? una : otras

// Las provincias con gente, de más a menos, con las primeras fotos de cada una
export function Censo({ por, soyYo, mira }) {
  return (
    <ol className={css.censo}>
      {[...por].map(([p, l]) => (
        <li key={p}><button type="button" id={`c${p}`} className={l.some(soyYo) ? css.tuya : ''} onClick={() => mira(p)}>
          <b>{nombre(p)}</b>
          <span className={css.tira}>{l.slice(0, CABEN).map(g => <Retrato key={g.a} de={g} width="24" height="30" loading="lazy" />)}</span>
          <span className={css.cuantas}>{l.length}<span className="oculto"> {varias(l.length, 'persona', 'personas')}</span></span>
        </button></li>
      ))}
    </ol>
  )
}
