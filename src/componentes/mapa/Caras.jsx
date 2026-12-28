import { useLayoutEffect, useState } from 'react'
import { enElMar, nombre } from './provinciasDelMapa.js'
import { figura, foto } from '../comun/Retrato.jsx'
import css from './mapa.module.css'

const ANCHO = 30, ALTO = 37, PASO = 21

const pisa = (a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
// Cerca de su nombre, dentro de su provincia si se puede y donde menos tape
function hueco(svg, id, ancho, puestas, nombres) {
  const t = nombres.get(id), cx = t.x + t.width / 2, cy = t.y + t.height / 2, tierra = !enElMar(id) && svg.querySelector(`[data-id="${id}"]`); let mejor
  for (let dx = -72; dx <= 72; dx += 6) for (let dy = -60; dy <= 60; dy += 5) {
    const c = { x: cx + dx - ancho / 2, y: cy + dy - ALTO / 2, width: ancho, height: ALTO }; if (c.x < 2 || c.x + ancho > 1006 || c.y < 36 || c.y + ALTO > 754) continue
    const fuera = tierra && !tierra.isPointInFill(new DOMPoint(cx + dx, cy + dy))
    const coste = [...nombres.values()].reduce((s, n) => s + pisa(c, n), 0) * 9 + puestas.reduce((s, q) => s + pisa(c, q), 0) * 6 + Math.hypot(dx, dy) + (fuera ? 160 : 0)
    if (!mejor || coste < mejor.coste) mejor = { ...c, coste }
  }
  return mejor
}

// Las fotos de carné: hasta tres por provincia (dos si hay gente en casi todas) y cuántas más hay
export function Caras({ svg, por, soyYo, mira }) {
  const [montones, pon] = useState([])
  useLayoutEffect(() => { // el sitio depende de lo que ocupan los nombres, así que hay que medirlos ya pintados
    const nombres = new Map([...svg.current.querySelectorAll('[data-rotulo]')].map(t => [t.dataset.rotulo, t.getBBox()])), puestas = [], caben = por.size > 26 ? 2 : 3
    pon([...por].map(([id, gente]) => {
      const ve = gente.slice(0, gente.length > caben ? caben - 1 : caben), mas = gente.length - ve.length, s = hueco(svg.current, id, ANCHO + PASO * (ve.length + !!mas - 1), puestas, nombres); puestas.push(s)
      return { id, ve, mas, x: s.x, y: s.y, titulo: `${nombre(id)}: ${gente.slice(0, 6).map(v => '@' + v.a).join(', ')}${gente.length > 6 ? ` y ${gente.length - 6} más` : ''}` }
    }))
  }, [por])

  return <g className={css.caras}>{montones.map(({ id, ve, mas, x, y, titulo }) => (
    <g key={id} onClick={() => mira(id)}>
      <title>{titulo}</title>
      {mas > 0 && <>
        <rect x={x + ve.length * PASO} y={y} width={ANCHO} height={ALTO} stroke="#0b5a3c" />
        <text x={x + ve.length * PASO + ANCHO - PASO / 2} y={y + ALTO / 2 + 5} style={mas > 99 ? { fontSize: 11 } : undefined}>+{mas}</text>
      </>}
      {ve.map((v, i) => <Cara key={v.a} v={v} x={x + i * PASO} y={y} tuya={soyYo(v)} />).reverse()}
    </g>
  ))}</g>
}

function Cara({ v, x, y, tuya }) {
  const [falla, ponFalla] = useState(false)
  return <>
    <rect className={tuya ? css.tuya : ''} x={x} y={y} width={ANCHO} height={ALTO} stroke="#0b5a3c" />
    <image href={falla ? figura(v.a) : foto(v)} onError={() => ponFalla(true)} x={x + 2} y={y + 2} width={ANCHO - 4} height={ALTO - 4} preserveAspectRatio="xMidYMid slice" />
  </>
}
