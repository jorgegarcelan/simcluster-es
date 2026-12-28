import { Retrato } from '../comun/Retrato.jsx'
import { nombre } from './provinciasDelMapa.js'
import css from './censo.module.css'

const CABEN = 24, varias = (n, una, otras) => n === 1 ? una : otras

// Las provincias con gente, de más a menos. Cada renglón es una barra hecha con sus fotos: todas van a la misma distancia, así que la más larga es la que tiene más
export function Censo({ por, soyYo, mira }) {
  const paso = Math.min(15, 126 / Math.max(1, Math.min(CABEN, Math.max(...[...por.values()].map(l => l.length))) - 1))
  return (
    <ol className={css.censo} style={{ '--paso': `${paso}px` }}>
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
