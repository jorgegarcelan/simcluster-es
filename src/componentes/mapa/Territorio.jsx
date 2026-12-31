import { CANARIAS, GEO } from '../../lib/comun/geo.js'
import { DIBUJOS, enElMar, ISLAS, losQueCaben, nivel, RAROS, rotulo, VISTA } from './provinciasDelMapa.js'
import css from './territorio.module.css'

const IDS = Object.keys(GEO), TONOS = [css.vacia, css.pocos, css.algunos, css.bastantes, css.muchos]
// Las 52, y las dos de fuera del mapa si hay alguien o si es la que se mira
const salen = (por, elegida) => [...IDS, ...RAROS.filter(id => por.has(id) || id === elegida)]
const tono = (gente = [], soyYo) => gente.some(soyYo ?? (() => false)) ? css.tuya : TONOS[nivel(gente.length)]

// Lo que en una pantalla estrecha va en otro sitio
export const movida = id => ISLAS.includes(id) ? css.islas : RAROS.includes(id) ? css.raros : ''

// El dibujo entero. En una pantalla estrecha se recorta para que España la llene de lado a lado, sin arrastrar nada. vuelo: para acercarlo
export const Lienzo = ({ vuelo, className = '', children, ...props }) => <div className={`${css.lienzo} ${className}`} ref={vuelo}><svg viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.w} ${VISTA.h}`} role="img" {...props}>{children}</svg></div>

// Las provincias, en un verde más claro cuanta más gente vive en ellas, y la tuya en amarillo. por: provincia → su gente. cuando: arroba → en qué momento de la entrada llegó, de 0 a 1
export function Tierra({ por, elegida, soyYo, cuando, cerca }) {
  return <>
    <path d={CANARIAS} className={`${css.recuadro} ${css.islas}`} />
    <g className={`${css.tierra} ${cerca ? css.finas : ''}`}>{salen(por, elegida).map(id => { const l = por.get(id); return <path key={id} id={`p${id}`} d={DIBUJOS[id]} data-p={id} className={`${tono(l, soyYo)} ${movida(id)}`} style={l && cuando && { '--cuando': Math.min(...l.map(cuando)) }} /> })}</g>
    {elegida && <use href={`#p${elegida}`} className={`${css.elegida} ${cerca ? css.finas : ''}`} />}
  </>
}

// Los nombres van encima de todo lo demás. cerca: si el mapa se ha acercado, que entonces van más pequeños
// En una pantalla estrecha, con España entera, van los que caben a un tamaño que se lea, y al acercarse, todos. Se pintan los dos juegos y el CSS enseña el que toca, para no esperar a medir la pantalla
export const CERCA = .6
export function Rotulos({ por, elegida, soyYo, cerca, conFotos }) {
  const tuya = soyYo && [...por].find(([, l]) => l.some(soyYo))?.[0]
  return <>
    <g className={`${css.letras} ${cerca ? css.cerca : css.todas}`}>{salen(por, elegida).map(id => {
      const { x, guia, lineas } = rotulo(id, cerca ? CERCA : 1)
      return (
        <g key={id} className={`${enElMar(id) ? css.mar : tono(por.get(id), soyYo)} ${movida(id)}`}>
          {guia && <path d={guia} />}
          <text data-rotulo={id}>{lineas.map(l => <tspan key={l.y} x={x} y={l.y}>{l.texto}</tspan>)}</text>
        </g>
      )
    })}</g>
    {!cerca && <g className={`${css.letras} ${css.grandes}`} aria-hidden="true">
      {losQueCaben(por, elegida, tuya, conFotos).map(({ id, cx, mar, lineas }) => <g key={id} className={mar ? css.mar : tono(por.get(id), soyYo)}><text data-rotulo={id}>{lineas.map(l => <tspan key={l.y} x={cx} y={l.y}>{l.texto}</tspan>)}</text></g>)}
      {RAROS.filter(id => por.has(id) || id === elegida).map(id => { const { x, lineas } = rotulo(id); return <g key={id} className={`${tono(por.get(id), soyYo)} ${css.raros}`}><text data-rotulo={id} x={x} y={lineas[0].y}>{lineas[0].texto}</text></g> })}
    </g>}
  </>
}
