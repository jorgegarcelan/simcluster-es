'use client'
import { useEffect, useState } from 'react'
import { sitio } from '../../lib/comun/embajadas.js'
import { escribeA, MENSAJES, publica } from '../../lib/comun/postales.js'
import { fallo, manda } from '../comun/participa.js'
import { Retira } from '../comun/Retira.jsx'
import { mismaArroba, refresca, useYo } from '../comun/sesion.js'
import citar from '../citaciones/citaciones.module.css'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Va } from '../panel/piezas.jsx'
import { Postal } from './Postal.jsx'
import css from './postales.module.css'

// Una postal, en su dirección. La puede abrir cualquiera que tenga el enlace; romperla, solo quien la mandó y quien la recibió. d: la que da una() en el servidor
export function Una({ d }) {
  const yo = useYo(), dentro = !!yo?.j, mia = dentro && mismaArroba(yo.a, d.de), para = dentro && mismaArroba(yo.a, d.para), [rota, ponRota] = useState(false), [mal, ponMal] = useState(''); useEffect(() => { refresca() }, [])
  const rompe = async () => { ponMal(''); const [ok, r] = await manda('postales', 'DELETE', { id: d.id }); if (ok || r.error === 'noEsta') ponRota(true); else ponMal(fallo(r)) }
  return (
    <main className={`mesa ${citar.pagina}`}>
      <Cabecera de="participa" />
      <div className={citar.una}>
        {!rota && <Postal d={d} className={css.sola} />}
        <section className={`hoja ${citar.toca} ${rota ? css.rota : ''}`} aria-labelledby="toca">
          {rota ? <>
            <h1 id="toca">Rota</h1><p role="status">Ya no está en ningún buzón, y su enlace no lleva a ninguna parte.</p>
            <div className={citar.acciones}><Va a="/postales" className="boton">Escribir otra</Va></div>
          </> : <>
            <h1 id="toca">{para ? `Te escribe @${d.de}` : mia ? `La mandaste a @${d.para}` : `De @${d.de} para @${d.para}`}</h1>
            <p>«{MENSAJES[d.m]}»</p><p>Desde {sitio(d.p, d.e)}.</p>
            <div className={citar.acciones}>
              <Va a={para ? escribeA(d.de) : '/postales'} className="boton">{para ? 'Contestar' : mia ? 'Escribir otra' : 'Mandar una tuya'}</Va>
              {(mia || para) && <a className="boton hueco" href={publica(d)} target="_blank" rel="noopener">Publicarla en X</a>}
              {(mia || para) && <Retira que="Romperla" retira={rompe}>Sí, romperla para las dos partes</Retira>}
            </div>
            {mal && <p className="mal" role="alert">{mal}</p>}
          </>}
        </section>
      </div>
    </main>
  )
}
