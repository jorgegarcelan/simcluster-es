import { CANARIAS, COSTA, GEO } from '../../lib/comun/geo.js'
import { alto, DIBUJOS, enElMar, RAROS, rotulo } from './provinciasDelMapa.js'
import css from './territorio.module.css'

const IDS = Object.keys(GEO), GIRO = [18, 66, 112, 158, 90]
const MAR = [44, 34, 25, 17, 10, 4] // las líneas del agua, cada vez más juntas al llegar a la costa
const TOPE = 24 // las hojas que se dibujan como mucho en un montón
const azar = n => { const x = Math.sin(n * 91.7) * 47453.5; return x - Math.floor(x) - .5 }

// La mesa: el mar y, en el sitio de cada provincia, el hueco donde van sus hojas. Donde no vive nadie se ve el hueco. por: provincia → su gente
export function Mesa({ por, elegida }) {
  const hay = [...por.keys()], vacias = IDS.filter(id => !por.has(id)), llenas = IDS.filter(id => por.has(id))
  return <>
    <defs>{Object.entries(DIBUJOS).map(([id, d]) => <path key={id} id={`p${id}`} d={d} />)}<path id="costa" d={COSTA} /></defs>
    <g className={css.mar}>{MAR.map((w, i) => <g key={w}><use href="#costa" strokeOpacity={.3 + i * .12} strokeWidth={w * 2 + 1.6} /><use href="#costa" strokeWidth={w * 2} /></g>)}</g>
    <path d={CANARIAS} className={css.recuadro} />
    <g className={css.huecos}>{[...llenas, ...vacias.toSorted((a, b) => (a === elegida) - (b === elegida))].map(id => <use key={id} href={`#p${id}`} data-p={id} className={id === elegida && !por.has(id) ? css.elegido : ''} />)}</g>
    <g className={css.sombras}>{hay.map(id => { const h = alto(por.get(id).length); return <use key={id} href={`#p${id}`} transform={`translate(${3 + h * .45} ${3 + h * .4})`} /> })}</g>
  </>
}

// Los montones: una hoja por persona, en el orden en que llegaron, y la tuya encima de todas. cuando: arroba → a qué altura de la entrada cae su hoja, de 0 a 1
export function Montones({ por, elegida, soyYo, cuando }) {
  const deNorteASur = [...por].sort(([a], [b]) => (GEO[a]?.y ?? 0) - (GEO[b]?.y ?? 0))
  return <>
    <defs>{IDS.filter(id => por.has(id)).map(id => <pattern key={id} id={`t${id}`} className={css.trama} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform={`rotate(${GIRO[GEO[id].c]})`}><path d="M0 2.5H5" style={{ '--gordo': Math.min(3.4, .7 + Math.log2(por.get(id).length) * .7) }} /></pattern>)}</defs>
    {deNorteASur.map(([id, gente]) => {
      const { x, y } = GEO[id] ?? { x: 105, y: 240 }, hojas = [...gente.filter(g => !soyYo(g)), ...gente.filter(soyYo)].slice(-TOPE), h = alto(gente.length)
      return (
        <g key={id} data-p={id} className={`${css.monton} ${id === elegida ? css.elegido : ''}`}>
          {hojas.map((g, i) => {
            const ultima = i === hojas.length - 1, s = (parseInt(id, 10) || 99) * 31 + i
            return (
              <g key={g.a} style={{ '--cuando': cuando(g) }} transform={`translate(${ultima ? 0 : azar(s) * 1.8} ${-(i + 1) / hojas.length * h}) rotate(${ultima ? 0 : azar(s + .5) * 1.3} ${x} ${y})`}>
                <use href={`#p${id}`} className={soyYo(g) ? css.tuya : ultima ? css.b : [css.a, css.b, css.a, css.c, css.b][i % 5]} />
                {ultima && GEO[id] && !soyYo(g) && <use href={`#p${id}`} className={css.tinta} fill={`url(#t${id})`} />}
              </g>
            )
          })}
        </g>
      )
    })}
  </>
}

// Los nombres van encima de todo lo demás, y siempre se ven: sobre el papel, en tinta; en un hueco o en el mar, en claro. cerca: si el mapa se ha acercado, que entonces van más pequeños
export const CERCA = .6
export function Rotulos({ por, elegida, cerca }) {
  return <g className={`${css.letras} ${cerca ? css.cerca : ''}`}>{[...IDS, ...RAROS.filter(id => por.has(id))].map(id => {
    const n = por.get(id)?.length ?? 0, { x, guia, lineas } = rotulo(id, n, cerca ? CERCA : 1)
    return (
      <g key={id} data-p={id} className={`${n && !enElMar(id) ? css.enPapel : ''} ${id === elegida ? css.elegido : ''}`}>
        {guia && <><path d={guia} /><path d={guia} /></>}
        <text data-rotulo={id}>{lineas.map(l => <tspan key={l.y} x={x} y={l.y}>{l.texto}</tspan>)}</text>
      </g>
    )
  })}</g>
}
