'use client'
import { useState } from 'react'
import { DEMAS, PRINCIPALES, TELA } from './tintas.js'
import css from './marca.module.css'

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const oscuro = h => { const [r, g, b] = rgb(h); return r * .3 + g * .59 + b * .11 < 140 }

// Una tira de color, como la que lleva al margen un pliego de imprenta. Al pulsar una tinta se copia
function Tira({ l, className = '' }) {
  const [dice, ponDice] = useState(['', ''])
  const copia = async (h, nombre) => { try { await navigator.clipboard.writeText(h); ponDice([h, `Copiado: ${nombre}, ${h}`]) } catch { ponDice([h, `No se ha podido copiar. Es ${h}`]) } }
  return (
    <div className={`${css.tira} ${className}`}>
      <ul>{l.map(([, nombre, h, para]) => <li key={h}><button type="button" className={oscuro(h) ? css.enBlanco : ''} style={{ '--h': h }} onClick={() => copia(h, nombre)} aria-label={`Copiar ${nombre}, ${h}`}><b>{nombre}</b><span>{dice[0] === h && dice[1].startsWith('Cop') ? 'Copiado' : h}</span><small>{para}</small></button></li>)}</ul>
      <p className={dice[1].startsWith('No') ? '' : 'oculto'} role="status">{dice[1]}</p>
    </div>
  )
}
export const Tela = () => <Tira l={TELA} className={css.dos} />
export const Tintas = () => <><Tira l={PRINCIPALES} className={css.principales} /><Tira l={DEMAS} className={css.demas} /></>
