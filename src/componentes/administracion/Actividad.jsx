import { useState } from 'react'
import { Tramos } from '../diseno/Tramos.jsx'
import { Titulo } from './Cosa.jsx'
import css from './panel.module.css'

const FILAS = [['altas', 'Altas'], ['ideas', 'Ideas'], ['firmas', 'Firmas'], ['candidaturas', 'Candidaturas'], ['votos', 'Votos'], ['citas', 'Citaciones'], ['postales', 'Postales']]
const dia = mas => { const f = new Intl.DateTimeFormat('es', { timeZone: 'UTC', day: 'numeric', ...mas }); return d => f.format(new Date(d)).replace(',', '') }, CORTO = dia({ month: 'short' }), LARGO = dia({ weekday: 'long', month: 'long' })

// Cuánto ha llegado cada día. Cada fila tiene su escala, porque hay muchas más firmas que candidaturas. Al pasar por un día, o con las flechas, los números son los de ese día. dias y cifras: como los da inicio.js. filas: cuáles salen, [cuál, nombre]
export function Actividad({ dias, cifras, filas = FILAS }) {
  const [n, ponN] = useState(14), [i, ponI] = useState(null), l = dias.slice(-n)
  const mira = e => { const d = e.target.closest('[data-i]'); ponI(d ? +d.dataset.i : null) }
  const tecla = e => { const paso = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (e.key === 'Escape') ponI(null); if (paso) { e.preventDefault(); ponI(i === null ? n - 1 : Math.min(n - 1, Math.max(0, i + paso))) } }
  return <>
    <div className={css.titulo}><Titulo id="actividad" icono="sube">Actividad</Titulo><Tramos nombre="Cuántos días" opciones={[7, 14, 30].map(x => [x, `${x} días`])} vale={n} pon={x => { ponN(x); ponI(null) }} /></div>
    <div className={css.barras} role="group" aria-label="Por días. Con las flechas se ve cada uno" tabIndex={0} data-mira={i !== null || undefined} onPointerMove={mira} onPointerDown={mira} onPointerLeave={e => e.pointerType === 'mouse' && ponI(null)} onKeyDown={tecla} onBlur={() => ponI(null)}>
      {filas.map(([que, nombre]) => { const suyos = cifras[que].dias.slice(-n), alto = Math.max(1, ...suyos); return (
        <div key={que}>
          <span>{nombre}</span>
          <div aria-hidden="true">{suyos.map((x, j) => <span key={l[j]} data-i={j} data-aqui={i === j || undefined}><i style={{ height: x ? `max(4px,${x / alto * 100}%)` : undefined }} /></span>)}</div>
          <b>{i === null ? suyos.reduce((s, x) => s + x, 0) : suyos[i]}</b>
        </div>
      ) })}
      <p>{i === null ? <><span>{CORTO(l[0])}</span><span>hoy</span></> : <b>{i === n - 1 ? 'Hoy' : LARGO(l[i])}</b>}</p>
    </div>
    <div className="oculto"><table>
      <caption>Actividad de los últimos {n} días</caption>
      <thead><tr><th scope="col">Día</th>{filas.map(([que, nombre]) => <th key={que} scope="col">{nombre}</th>)}</tr></thead>
      <tbody>{l.map((d, j) => <tr key={d}><th scope="row">{LARGO(d)}</th>{filas.map(([que]) => <td key={que}>{cifras[que].dias.slice(-n)[j]}</td>)}</tr>)}</tbody>
    </table></div>
  </>
}
