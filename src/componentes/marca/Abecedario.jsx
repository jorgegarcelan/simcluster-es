'use client'
import { useId, useState } from 'react'
import { FAMILIA } from './familia.js'
import css from './marca.module.css'

const LETRAS = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZabcdefghijklmnñopqrstuvwxyz0123456789áéíóúü¿?¡!«»&@€']

// Todas las letras y, al lado, la que se señala, en grande y entre sus pautas. Son botones de radio: con el teclado se va de una a otra con las flechas
export function Abecedario() {
  const [letra, ponLetra] = useState('Ñ'), grupo = useId()
  return (
    <div className={css.abecedario}>
      <div className={css.grande} aria-hidden="true"><p className={FAMILIA.versal}><i className={css.pauta} />{letra}</p></div>
      <fieldset className={FAMILIA.versal}>
        <legend className="oculto">El abecedario</legend>
        {LETRAS.map(l => <label key={l} onPointerEnter={e => e.pointerType === 'mouse' && ponLetra(l)}><input type="radio" name={grupo} checked={l === letra} onChange={() => ponLetra(l)} />{l}</label>)}
      </fieldset>
    </div>
  )
}
