'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CANARIAS, GEO } from '../../lib/comun/geo.js'
import { enElMar, rotulo } from '../../componentes/espera/provinciasDelMapa.js'
import { useVisto } from './useVisto.js'
import css from './mapa.module.css'

const IDS = Object.keys(GEO), GIRO = [18, 66, 112, 158, 90], GORDO = [.55, 1.7, 2.5, 3.2, 3.9]
const MAR = [46, 36, 27, 19, 12, 6] // las líneas del agua, cada vez más juntas al llegar a la costa

// El mapa grabado: cada provincia lleva más tinta cuanta más gente vive en ella
export function Mapa() {
  const [gente, ponGente] = useState(null), ref = useVisto('30%'), marco = useRef(null)
  useEffect(() => { const m = marco.current; m.scrollLeft = (m.scrollWidth - m.clientWidth) * .52 }, []) // en el móvil es más ancho que la pantalla y empieza en Madrid
  useEffect(() => { fetch('/api/mapa').then(async r => r.ok && ponGente((await r.json()).gente)).catch(() => {}) }, [])
  const por = useMemo(() => Map.groupBy((gente ?? []).filter(g => GEO[g.p]), g => g.p), [gente]), viven = [...por.values()].reduce((s, l) => s + l.length, 0)
  return (
    <section className={css.mapa} ref={ref}>
      <div>
        <h2>Cuanta más tinta, más gente</h2>
        <p>{viven > 0 && `Viven ${viven} personas en ${por.size} provincias. ${por.size < 52 ? `Quedan ${52 - por.size} por repoblar.` : ''}`}</p>
        <Link className="boton hueco" href="/mapa">Ver quién vive en cada una</Link>
      </div>
      <div className={css.marco} ref={marco} tabIndex={0} role="group" aria-label="Mapa">
      <svg viewBox="-40 -6 1090 800" role="img" aria-label={`Mapa de las 52 provincias. ${viven ? `Hay gente en ${por.size}` : ''}`}>
        <defs>
          <g id="tierra">{IDS.map(id => <path key={id} d={GEO[id].d} />)}</g>
          {IDS.map(id => { const n = por.get(id)?.length ?? 0; return <pattern key={id} id={`t${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform={`rotate(${GIRO[GEO[id].c]})`}><rect width="5" height="5" fill="#f1ecd9" /><path d="M0 2.5H5" style={{ '--gordo': GORDO[Math.min(n, 4)] }} /></pattern> })}
        </defs>
        {MAR.map((w, i) => <g key={w} strokeLinejoin="round" fill="none"><use href="#tierra" stroke="#0b5a3c" strokeOpacity={.35 + i * .11} strokeWidth={w * 2 + 1.7} /><use href="#tierra" stroke="#f1ecd9" strokeWidth={w * 2} /></g>)}
        <path d={CANARIAS} className={css.recuadro} />
        <g className={css.tierra}>{IDS.map(id => <path key={id} d={GEO[id].d} fill={`url(#t${id})`} />)}</g>
        <g className={css.letras} aria-hidden="true">{IDS.map(id => { const { x, guia, lineas } = rotulo(id); return <g key={id}>{guia && <path d={guia} />}<text className={enElMar(id) ? css.fuera : ''}>{lineas.map(l => <tspan key={l.y} x={x} y={l.y}>{l.texto}</tspan>)}</text></g> })}</g>
      </svg>
      </div>
    </section>
  )
}
