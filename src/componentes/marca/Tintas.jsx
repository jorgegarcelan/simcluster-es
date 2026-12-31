'use client'
import { useState } from 'react'
import { DEMAS, PRINCIPALES, TELA } from './tintas.js'
import css from './marca.module.css'

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(' ')

// Unas fichas de color, como las de una imprenta. Al pulsar una se copia
function Fichas({ l, className = '' }) {
  const [dice, ponDice] = useState('')
  const copia = async (h, nombre) => { try { await navigator.clipboard.writeText(h); ponDice(`Copiado: ${nombre}, ${h}`) } catch { ponDice(`No se ha podido copiar. Es ${h}`) } }
  return (
    <>
      <ul className={`${css.fichas} ${className}`}>{l.map(([id, nombre, h, para]) => <li key={h} className={`hoja ${css.ficha}`}><button type="button" onClick={() => copia(h, nombre)} aria-label={`Copiar ${nombre}, ${h}`}><i style={{ background: h }} /><b>{nombre}</b><span>{h}</span><span>{rgb(h)}</span></button><p>{para}</p></li>)}</ul>
      <p className={css.copiado} role="status">{dice}</p>
    </>
  )
}
export const Tela = () => <Fichas l={TELA} className={css.dos} />
export const Tintas = () => <><Fichas l={PRINCIPALES} className={css.principales} /><Fichas l={DEMAS} /></>
