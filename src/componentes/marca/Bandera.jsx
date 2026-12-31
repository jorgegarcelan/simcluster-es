import { CAMPO, CORONA, DIFF, GRUESO, LLAVES, NODOS, PIEZAS, PUERTA, RED } from '../../lib/comun/escudo.js'
import { TELA } from './tintas.js'
import css from './bandera.module.css'

// De dónde sale la bandera: un cambio en git, sus dos líneas y lo que queda al ponerles el escudo
const QUITA = DIFF.findIndex(([s]) => s === '-')
export const Origen = () => (
  <ol className={css.origen}>
    <li>
      <pre className={css.diff}>{DIFF.map(([s, t], i) => <span key={t} className={s === '-' ? css.quita : s === '+' ? css.pone : i < QUITA - 1 ? css.cabeza : undefined}>{s}{t}{'\n'}</span>)}</pre>
      <h3>Un cambio en git</h3>
      <p>El diff pone en rojo y con un menos la línea que se quita, y en verde y con un más la que entra en su sitio.</p>
    </li>
    <li>
      <div className={css.lineas} style={{ '--quita': TELA[0][2], '--pone': TELA[1][2] }} aria-hidden="true"><i /><i /></div>
      <h3>Las dos líneas, solas</h3>
      <p>Sin lo escrito quedan dos franjas iguales con su signo, el de Buril. La roja quita y la verde añade.</p>
    </li>
    <li>
      <img src="/bandera.svg" width="60" height="40" alt="La bandera: la franja roja con un menos, la verde con un más y el escudo entre llaves" />
      <h3>La bandera</h3>
      <p>Encima va el escudo, entre llaves. Mide tres de ancho por dos de alto.</p>
    </li>
  </ol>
)

const DIBUJO = {
  llaves: <path d={LLAVES} />,
  corona: <><path d={CORONA} /><path className={css.hueco} d={PUERTA} /></>,
  campo: <path d={CAMPO} />,
  red: <><path className={css.hilos} strokeWidth={GRUESO} d={RED} /><path d={NODOS} /></>,
}
// El escudo en grande y sus piezas. Al pasar por una, las demás se apagan
export const Blason = () => <>
  <div className={`noche ${css.blason}`}><svg viewBox="6 14 188 164" role="img" aria-label="El escudo de la República">{PIEZAS.map(({ id }) => <g key={id} data-pieza={id}>{DIBUJO[id]}</g>)}</svg></div>
  <ul className={css.partes}>{PIEZAS.map(({ id, nombre, dice, caja }) => <li key={id}><svg viewBox={caja} aria-hidden="true">{DIBUJO[id]}</svg><div><h3>{nombre}</h3><p>{dice}</p></div></li>)}</ul>
</>
