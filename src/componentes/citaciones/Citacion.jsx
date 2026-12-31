'use client'
import { useEffect } from 'react'
import { mismaArroba, refresca, useYo } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Va } from '../panel/piezas.jsx'
import { EnSuSobre } from './Cedula.jsx'
import css from './citaciones.module.css'

// Lo que recibe quien ha sido citado. g y esta: lo que dice comoEsta(). La puede abrir cualquiera, así que habla a las dos partes
export function Citacion({ a, por, g, esta }) {
  const yo = useYo(), soy = mismaArroba(a, yo?.a), dentro = esta === 'dentro' || soy && !!yo?.j; useEffect(() => { refresca() }, [])
  return (
    <main className={`mesa ${css.pagina}`}>
      <Cabecera de="participa" />
      <div className={css.una}>
      <EnSuSobre as="h1" a={g?.a ?? a} por={por} dentro={dentro} />
      <section className={`hoja ${css.toca}`} aria-labelledby="toca">
        {dentro ? <>
          <h2 id="toca">{soy ? 'Ya has comparecido' : 'Ya ha comparecido'}</h2>
          <p>{g?.k ? <>{soy ? 'Constas como' : `@${g.a} consta como`} {g.k}.</> : 'El expediente se archiva.'} Falta más gente.</p>
        </> : yo && !soy ? <>
          <h2 id="toca">Esta citación no es para ti</h2>
          <p>Es para @{g?.a ?? a}, que todavía no ha comparecido. Tú puedes citar a otra persona.</p>
        </> : <>
          <h2 id="toca">¿Eres @{g?.a ?? a}?</h2>
          <p>{esta === 'lista' ? 'Ya estás en la lista. Entra con X y sellas tu DNIA.' : 'Entras con X, dices en qué provincia vives y sales con tu DNIA. El cargo lo deciden tus tuits.'} No podemos publicar nada por ti.</p>
        </>}
        <div className={css.acciones}>
          {!dentro && (!yo || soy) && <a className="boton" href={`/api/x?cita=${por}`}>Entrar con X</a>}
          <Va a="/citaciones" className={`boton ${!dentro && (!yo || soy) ? 'hueco' : ''}`}>Citar a otra persona</Va>
          {dentro && g && <Va a={soy ? '/perfil' : g.ver} className="boton hueco">{soy ? 'Ver tu pasaporte' : 'Ver su pasaporte'}</Va>}
        </div>
      </section>
      </div>
    </main>
  )
}
