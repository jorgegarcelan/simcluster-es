import { useState } from 'react'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { cuenta, LARGO, limpia, pega } from '../../lib/comun/textoDeIdea.js'
import { useBorrador } from '../comun/participa.js'
import css from './ideas.module.css'

// etapa: la que se está mirando, que sale ya elegida
export function Proponer({ etapa, propone }) {
  const [texto, ponTexto] = useBorrador('idea'), [mal, ponMal] = useState(''), [ocupado, ponOcupado] = useState(false), quedan = LARGO.max - cuenta(limpia(texto))
  const manda = async e => {
    e.preventDefault(); const f = new FormData(e.currentTarget), t = limpia(texto), no = pega(t); if (no) return ponMal(no)
    ponOcupado(true); ponMal(''); const fallo = await propone({ texto: t, etapa: f.get('etapa') || null }); ponOcupado(false); if (fallo) ponMal(fallo); else ponTexto('')
  }
  return (
    <form className={`hoja ${css.proponer}`} noValidate onSubmit={manda}>
      <label htmlFor="idea">Tu idea</label>
      <textarea id="idea" rows={4} value={texto} aria-describedby="cabe" onChange={e => { ponTexto(e.target.value); ponMal('') }} />
      <label htmlFor="de">Etapa</label>
      <select id="de" name="etapa" defaultValue={etapa === 'otra' ? '' : etapa}>
        <option value="">{OTRA}</option>
        {ETAPAS.map(e => <option key={e.id} value={e.id}>{e.n}. {e.titulo}</option>)}
      </select>
      <button className="boton" disabled={ocupado}>Proponer</button>
      <p id="cabe" role="status" className={mal ? 'mal' : ''}>{mal || (quedan < 0 ? `Sobran ${-quedan} caracteres.` : texto ? `Quedan ${quedan} caracteres.` : 'Sale con tu arroba. Sin enlaces ni menciones, y tres al día como mucho.')}</p>
    </form>
  )
}
