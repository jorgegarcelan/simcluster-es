import { Sobre } from '../diseno/Sobre.jsx'
import { Cartera } from '../jura/Cartera.jsx'
import { Miniatura } from './Miniaturas.jsx'
import css from './notificaciones.module.css'
import { Retrato } from './Retrato.jsx'

// El dibujo de una notificación. Se carga con la primera, porque trae los del menú. r: lo que dan las rutas, todo junto
export default function DibujoDeNotificacion({ x, r, yo }) {
  if (x.gente) return <div className={css.caras} data-n={Math.min(x.gente.length, 4)}>{x.gente.slice(0, 4).map(g => <Retrato key={g.a} de={g} width="48" height="60" />)}</div>
  if (x.dibujo === 'cartera') return <Cartera className={css.cartera} />
  if (x.dibujo === 'sobre') return <div className={css.mesa}><Sobre de={x.de} a={`@${yo}`} donde="Tu buzón" /></div>
  return <Miniatura de={x.dibujo} d={r ? { panel: r, concursos: r, ideas: x.idea ? { ideas: [x.idea] } : r } : {}} />
}
