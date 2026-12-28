import { mide } from './mide.js'
import css from './titular.module.css'

// En el móvil, un título largo va en dos líneas, y cada una llena el ancho. Se corta por donde queden más parecidas, sin dejar un «de» o un «la» al final
function parte(t) {
  const l = t.split(' '), cortes = l.slice(1).map((_, i) => i + 1).filter(i => l[i - 1].length > 3 || i === 2 && l[0].length > 3).map(i => [l.slice(0, i).join(' '), l.slice(i).join(' ')])
  return mide(t) > 8.5 && cortes.length ? cortes.toSorted((a, b) => Math.max(...a.map(mide)) - Math.max(...b.map(mide)))[0] : [t]
}

// El nombre de la página, a todo el ancho, salvo si es muy corto, como una arroba de cuatro letras, que saldría más alto que la pantalla. pisado: el papel que viene debajo les pisa los pies a las letras. No vale si alguna baja del renglón, como la «p»
export function Titular({ children: t, pisado }) {
  const l = parte(t)
  return (
    <div className={`mesa ${css.titular} ${pisado ? css.pisado : ''}`}>
      <h1 style={{ '--mide': Math.max(6, mide(t)) }}>{l.map((x, i) => <span key={x} style={{ '--mide': mide(x) }}>{x}{i < l.length - 1 && ' '}</span>)}</h1>
    </div>
  )
}
