import { CANARIAS, GEO } from '../../lib/comun/geo.js'
import { DIBUJOS, enElMar, nivel, RAROS, rotulo } from './provinciasDelMapa.js'
import css from './territorio.module.css'

const IDS = Object.keys(GEO), TONOS = [css.vacia, css.pocos, css.algunos, css.bastantes, css.muchos]
// Las 52, y las dos de fuera del mapa si hay alguien o si es la que se mira
const salen = (por, elegida) => [...IDS, ...RAROS.filter(id => por.has(id) || id === elegida)]
export const tono = (gente = [], soyYo) => gente.some(soyYo ?? (() => false)) ? css.tuya : TONOS[nivel(gente.length)]

// Las provincias, en un verde más claro cuanta más gente vive en ellas, y la tuya en amarillo. por: provincia → su gente. cuando: arroba → en qué momento de la entrada llegó, de 0 a 1
export function Tierra({ por, elegida, soyYo, cuando, cerca }) {
  return <>
    <path d={CANARIAS} className={css.recuadro} />
    <g className={`${css.tierra} ${cerca ? css.finas : ''}`}>{salen(por, elegida).map(id => { const l = por.get(id); return <path key={id} id={`p${id}`} d={DIBUJOS[id]} data-p={id} className={tono(l, soyYo)} style={l && cuando && { '--cuando': Math.min(...l.map(cuando)) }} /> })}</g>
    {elegida && <use href={`#p${elegida}`} className={`${css.elegida} ${cerca ? css.finas : ''}`} />}
  </>
}

// Los nombres van encima de todo lo demás, y siempre se ven. cerca: si el mapa se ha acercado, que entonces van más pequeños
export const CERCA = .6
export function Rotulos({ por, elegida, soyYo, cerca }) {
  return <g className={`${css.letras} ${cerca ? css.cerca : ''}`}>{salen(por, elegida).map(id => {
    const { x, guia, lineas } = rotulo(id, cerca ? CERCA : 1)
    return (
      <g key={id} className={enElMar(id) ? '' : tono(por.get(id), soyYo)}>
        {guia && <path d={guia} />}
        <text data-rotulo={id}>{lineas.map(l => <tspan key={l.y} x={x} y={l.y}>{l.texto}</tspan>)}</text>
      </g>
    )
  })}</g>
}
