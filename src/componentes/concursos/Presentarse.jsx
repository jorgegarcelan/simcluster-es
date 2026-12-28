import { useState } from 'react'
import { pegaEn, PORQUE } from '../../lib/comun/concursos.js'
import { cuenta, limpia, pega } from '../../lib/comun/textoDeIdea.js'
import { Moneda } from '../comun/Dinero.jsx'
import { useBorrador } from '../comun/participa.js'
import css from './concursos.module.css'

// d: el diseño de la moneda, para ver grabado en ella el nombre que se está escribiendo
export function Presentarse({ c, d, presenta }) {
  const [texto, ponTexto] = useBorrador(`${c.id}-texto`), [porque, ponPorque] = useBorrador(`${c.id}-porque`), [mal, ponMal] = useState(''), [ocupado, ponOcupado] = useState(false)
  const manda = async e => {
    e.preventDefault(); const t = limpia(texto), p = limpia(porque), no = pegaEn(c, t) ?? (p && pega(p, PORQUE)); if (no) return ponMal(no)
    ponOcupado(true); ponMal(''); const fallo = await presenta({ texto: t, porque: p }); ponOcupado(false); if (fallo) ponMal(fallo); else { ponTexto(''); ponPorque('') }
  }
  const sobran = [[texto, c.largo], [porque, PORQUE]].map(([v, { max }]) => cuenta(limpia(v)) - max).find(n => n > 0)
  return (
    <form className={`hoja ${css.presentarse}`} noValidate onSubmit={manda}>
      {c.id === 'moneda' && <Moneda d={d} nombre={limpia(texto).slice(0, c.largo.max)} cruz className={css.muestra} />}
      <label htmlFor="texto">{c.pide}</label>
      <input id="texto" type="text" autoComplete="off" value={texto} aria-describedby="nota" onChange={e => { ponTexto(e.target.value); ponMal('') }} />
      <label htmlFor="porque">Por qué <span>(si quieres)</span></label>
      <textarea id="porque" rows={3} value={porque} aria-describedby="nota" onChange={e => { ponPorque(e.target.value); ponMal('') }} />
      <button className="boton" disabled={ocupado}>Presentarme</button>
      <p id="nota" role="status" className={mal ? 'mal' : ''}>{mal || (sobran ? `Sobran ${sobran} caracteres.` : `Sale con tu arroba. Hasta ${c.largo.max} caracteres, y ${PORQUE.max} para el porqué.`)}</p>
    </form>
  )
}
