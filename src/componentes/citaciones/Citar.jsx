'use client'
import { useEffect, useRef, useState } from 'react'
import { arroba } from '../../lib/comun/arroba.js'
import { cita, comoEsta, motivo, MOTIVOS } from '../../lib/comun/citaciones.js'
import { mismaArroba, refresca, useYo } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import vitrina from '../diseno/vitrina.module.css'
import panel from '../panel/panel.module.css'
import { Va } from '../panel/piezas.jsx'
import { EnSuSobre } from './Cedula.jsx'
import css from './citaciones.module.css'

// Se cuenta que alguien ha citado y con qué motivo, nunca a quién. Si falla da igual: el tuit ya está abierto
const cuenta = por => { fetch('/api/citaciones', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ por }), keepalive: true }).catch(() => {}) }

// Citar a alguien. gente: la del mapa, para no citar a quien ya está. de: la arroba que viene escrita
export function Citar({ gente, de }) {
  const yo = useYo(), [texto, ponTexto] = useState(de), [por, ponPor] = useState(motivo()), envia = useRef(null); useEffect(() => { refresca() }, [])
  const a = arroba(texto), soy = !!a && mismaArroba(a, yo?.a), { g, esta } = comoEsta(a, gente), vale = a && !soy && esta !== 'dentro'
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="participa" titulo="Cita a quien falta" dice="Le llega en X esta carta con su nombre" />
      <div className={css.citar}>
        <form className={`${panel.tarjeta} ${css.impreso}`} onSubmit={e => { e.preventDefault(); envia.current?.click() }}>
          <div>
            <label htmlFor="a">A quién citas</label>
            <input id="a" value={texto} onChange={e => ponTexto(e.target.value)} maxLength="200" placeholder="@arroba" autoComplete="off" autoCapitalize="off" spellCheck="false" aria-describedby="dice" />
            <p id="dice" role="status">{!texto.trim() ? '' : !a ? <span className="mal">Eso no es una arroba. Lleva letras, números y guiones bajos, y no pasa de 15.</span>
              : soy ? 'Esa arroba es la tuya. Cita a otra persona.'
              : esta === 'dentro' ? <>@{g.a} ya ha comparecido. <Va a={g.ver}>Ver su pasaporte</Va></>
              : esta === 'lista' ? `@${g.a} está en la lista, pero le falta entrar con X. Cítale igual.` : ''}</p>
          </div>
          <Tramos lista rotulo nombre="Motivo" opciones={Object.entries(MOTIVOS)} vale={por} pon={ponPor} className={css.motivos} />
          <div className={css.envia}>
            {vale ? <a className="boton" ref={envia} href={cita(g?.a ?? a, por)} target="_blank" rel="noopener" onClick={() => cuenta(por)}>Citar en X</a> : <button className="boton" type="submit" disabled>Citar en X</button>}
            <p>Lo publicas tú. Aquí no se guarda a quién citas.</p>
          </div>
        </form>
        <div className={`${vitrina.vitrina} ${css.muestra}`}><EnSuSobre a={g?.a ?? a} por={por} dentro={esta === 'dentro'} /></div>
      </div>
    </main>
  )
}
