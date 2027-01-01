import { useEffect, useRef, useState } from 'react'
import { enFrase, NUEVO, TITULOS } from '../../lib/comun/constitucion.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { cuenta, LARGO, limpia, pega } from '../../lib/comun/textoDeIdea.js'
import { useBorrador } from '../comun/participa.js'
import { Firma } from '../diseno/Firma.jsx'
import panel from '../panel/panel.module.css'
import css from './ideas.module.css'

// yo: quién eres. para: de qué es lo que se está mirando, que sale ya elegido: el id de una etapa, o «articulo:» y el del artículo que se enmienda. propone(datos, vacia): vacia la caja en cuanto se guarda
export function Proponer({ yo, para, propone }) {
  const [texto, ponTexto] = useBorrador('idea'), [mal, ponMal] = useState(''), [ocupado, ponOcupado] = useState(false), [de, ponDe] = useState(para), quedan = LARGO.max - cuenta(limpia(texto)), caja = useRef(null)
  const articulo = de.startsWith('articulo:') ? de.slice(9) : null
  useEffect(() => { if (location.hash === '#idea') caja.current.focus() }, []) // quien viene de la Constitución a enmendar algo
  const manda = async e => {
    e.preventDefault(); const t = limpia(texto), no = pega(t); if (no) return ponMal(no)
    ponOcupado(true); ponMal(''); const fallo = await propone(articulo ? { texto: t, etapa: 'constituyente', articulo } : { texto: t, etapa: de || null }, () => ponTexto('')); ponOcupado(false); if (fallo) ponMal(fallo)
  }
  return (
    <form className={`${panel.tarjeta} ${css.proponer}`} noValidate onSubmit={manda}>
      <div>
        <label htmlFor="idea">{!articulo ? '¿Qué le falta al país?' : articulo === NUEVO ? '¿Qué diría el artículo?' : '¿Cómo quedaría, o qué le cambiarías?'}</label>
        <textarea id="idea" className={css.renglon} ref={caja} rows={3} value={texto} aria-describedby="cabe" onChange={e => { ponTexto(e.target.value); ponMal('') }} />
      </div>
      <div className={css.envia}>
        <label htmlFor="de">Para</label>
        <select id="de" value={de} onChange={e => { ponDe(e.target.value); ponMal('') }}>
          <option value="">{OTRA}</option>
          <optgroup label="Una etapa">{ETAPAS.map(e => <option key={e.id} value={e.id}>{e.n}. {e.titulo}</option>)}</optgroup>
          <optgroup label="Una enmienda a la Constitución">
            <option value={`articulo:${NUEVO}`}>Añadir un artículo</option>
            {TITULOS.flatMap(t => t.articulos).filter(x => !x.fijo).map(x => <option key={x.id} value={`articulo:${x.id}`}>{enFrase(x).replace('a', 'A')}</option>)}
          </optgroup>
        </select>
        <p className={css.firma} aria-hidden="true"><Firma a={yo.a} /></p>
        <button className="boton" disabled={ocupado}>{articulo ? 'Presentar la enmienda' : 'Proponer'}</button>
      </div>
      <p id="cabe" role="status" className={mal ? 'mal' : ''}>{mal || (quedan < 0 ? `Sobran ${-quedan} caracteres.` : texto ? `Quedan ${quedan} caracteres.` : 'Sale con tu arroba. Sin enlaces ni menciones, y tres al día como mucho.')}</p>
    </form>
  )
}
