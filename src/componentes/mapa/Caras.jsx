import { useLayoutEffect, useState } from 'react'
import { GEO } from '../../lib/comun/geo.js'
import { enElMar, ESTRECHA, mueve, nombre, VISTA } from './provinciasDelMapa.js'
import { CERCA, movida } from './Territorio.jsx'
import { figura, foto } from '../comun/Retrato.jsx'
import css from './mapa.module.css'

const MEDIDAS = { ancho: 22, alto: 27, paso: 25 }, porTanto = n => Object.fromEntries(Object.entries(MEDIDAS).map(([k, v]) => [k, v * n])), DE_CERCA = porTanto(CERCA), GRANDES = porTanto(1.6)

const pisa = (a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
// Los sitios que se prueban alrededor del nombre, de cerca a lejos
const PRUEBAS = Array.from({ length: 25 * 25 }, (_, i) => [(i % 25 - 12) * 6, (Math.floor(i / 25) - 12) * 5]).map(([dx, dy]) => [dx, dy, Math.hypot(dx, dy)]).sort((a, b) => a[2] - b[2])
// Cerca de su nombre, dentro de su provincia si se puede y donde menos tape. entera: en el móvil, con el dibujo recortado, las islas van en otro sitio y no todas las provincias llevan su nombre
function hueco(id, ancho, alto, puestas, nombres, entera) {
  const v = entera ? ESTRECHA : VISTA, [mx, my, k] = entera ? mueve(id) : [0, 0, 1], t = nombres.get(id) ?? { x: GEO[id].x + mx, y: GEO[id].y + my, width: 0, height: 0 }, cx = t.x + t.width / 2, cy = t.y + t.height / 2, tierra = (entera || !enElMar(id)) && document.getElementById(`p${id}`); let mejor
  const vecinos = [...nombres.values()].filter(n => Math.abs(n.x + n.width / 2 - cx) < 220 && Math.abs(n.y - cy) < 130), otras = puestas.filter(q => Math.abs(q.x - cx) < 260 && Math.abs(q.y - cy) < 140)
  for (const [dx, dy, lejos] of PRUEBAS) {
    if (mejor && lejos >= mejor.coste) break
    const c = { x: cx + dx - ancho / 2, y: cy + dy - alto / 2, width: ancho, height: alto }; if (c.x < v.x + 2 || c.x + ancho > v.x + v.w - 2 || c.y < v.y || c.y + alto > v.y + v.h - 2) continue
    let coste = lejos + vecinos.reduce((s, n) => s + pisa(c, n), 0) * 9 + otras.reduce((s, q) => s + pisa(c, q), 0) * 6; if (mejor && coste >= mejor.coste) continue
    if (tierra && !tierra.isPointInFill(new DOMPoint((cx + dx - mx) / k, (cy + dy - my) / k))) coste += 160 // esto es lo que más tarda, así que va lo último
    if (!mejor || coste < mejor.coste) mejor = { ...c, coste }
  }
  return mejor
}

// Lo que ocupa un nombre. Las fichas de quien no vive en España van movidas y agrandadas, y sus medidas salen sin contarlo
const enSuSitio = (t, entera) => { const { x, y, width, height } = t.getBBox(), [dx, dy, k] = entera && !GEO[t.dataset.rotulo] ? mueve(t.dataset.rotulo) : [0, 0, 1]; return { x: x * k + dx, y: y * k + dy, width: width * k, height: height * k } }

// Las fotos de carné, una al lado de otra: hasta tres por provincia (dos si hay gente en casi todas) y cuántas más hay. De cerca caben seis. entera: con España entera en el móvil van más grandes y caben dos
export function Caras({ svg, por, soyYo, cuando, cerca, entera }) {
  const [sitios, pon] = useState([]), m = cerca ? DE_CERCA : entera ? GRANDES : MEDIDAS
  useLayoutEffect(() => { // el sitio depende de lo que ocupan los nombres, así que hay que medirlos ya pintados
    const nombres = new Map([...svg.current.querySelectorAll('[data-rotulo]')].filter(t => t.getClientRects().length).map(t => [t.dataset.rotulo, enSuSitio(t, entera)])), puestas = [], caben = cerca ? 6 : entera || por.size > 26 ? 2 : 3
    pon([...por].map(([id, gente]) => {
      const ve = gente.slice(0, gente.length > caben ? caben - 1 : caben), mas = gente.length - ve.length, s = hueco(id, m.ancho + m.paso * (ve.length + !!mas - 1), m.alto, puestas, nombres, entera); puestas.push(s)
      return { id, ve, mas, x: s.x, y: s.y, cuando: Math.max(...gente.map(cuando)), titulo: `${nombre(id)}: ${gente.slice(0, 6).map(v => '@' + v.a).join(', ')}${gente.length > 6 ? ` y ${gente.length - 6} más` : ''}` }
    }))
  }, [por, cerca, entera])

  return <g className={`${css.caras} ${cerca ? css.cerca : entera ? css.entera : ''}`}>{sitios.map(({ id, ve, mas, x, y, titulo, cuando }) => (
    <g key={id} data-p={id} className={entera ? '' : movida(id)} style={{ '--cuando': cuando }}>
      <title>{titulo}</title>
      {mas > 0 && <>
        <rect x={x + ve.length * m.paso} y={y} width={m.ancho} height={m.alto} />
        <text x={x + ve.length * m.paso + m.ancho / 2} y={y + m.alto * .64} style={{ '--menos': mas > 99 ? .75 : 1 }}>+{mas}</text>
      </>}
      {ve.map((v, i) => <Cara key={v.a} v={v} x={x + i * m.paso} y={y} m={m} tuya={soyYo(v)} />)}
    </g>
  ))}</g>
}

function Cara({ v, x, y, m, tuya }) {
  const [falla, ponFalla] = useState(false), marco = m.ancho / 18
  return <>
    <rect className={tuya ? css.tuya : ''} x={x} y={y} width={m.ancho} height={m.alto} />
    <image href={falla ? figura(v.a, 48) : foto(v)} onError={() => ponFalla(true)} x={x + marco} y={y + marco} width={m.ancho - marco * 2} height={m.alto - marco * 2} preserveAspectRatio="xMidYMid slice" />
  </>
}
