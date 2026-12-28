import { CANARIAS, GEO } from '../../lib/comun/geo.js'
import css from './territorio.module.css'

const IDS = Object.keys(GEO), GIRO = [18, 66, 112, 158, 90], GORDO = [.55, 1.7, 2.5, 3.2, 3.9]
const MAR = [46, 36, 27, 19, 12, 6] // las líneas del agua, cada vez más juntas al llegar a la costa

// El mapa grabado: cada provincia lleva más tinta cuanta más gente vive en ella. Es lo que va dentro del <svg>, sin los nombres. por: provincia → su gente. elegida y mira: la que se está viendo y qué hacer al pulsar otra
export function Territorio({ por, elegida, mira }) {
  return <>
    <defs>
      <g id="tierra">{IDS.map(id => <path key={id} d={GEO[id].d} />)}</g>
      {IDS.map(id => <pattern key={id} id={`t${id}`} className={css.trama} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform={`rotate(${GIRO[GEO[id].c]})`}><rect width="5" height="5" /><path d="M0 2.5H5" style={{ '--gordo': GORDO[Math.min(por.get(id)?.length ?? 0, 4)] }} /></pattern>)}
    </defs>
    <g className={css.mar}>{MAR.map((w, i) => <g key={w}><use href="#tierra" strokeOpacity={.35 + i * .11} strokeWidth={w * 2 + 1.7} /><use href="#tierra" strokeWidth={w * 2} /></g>)}</g>
    <path d={CANARIAS} className={css.recuadro} />
    {/* La elegida va la última, para que su borde quede encima */}
    <g className={`${css.tierra} ${mira ? css.sepulsa : ''}`}>{IDS.toSorted((a, b) => (a === elegida) - (b === elegida)).map(id => <path key={id} data-id={id} d={GEO[id].d} style={id === elegida ? undefined : { fill: `url(#t${id})` }} className={id === elegida ? css.elegida : ''} onClick={mira && (() => mira(id))} />)}</g>
  </>
}
