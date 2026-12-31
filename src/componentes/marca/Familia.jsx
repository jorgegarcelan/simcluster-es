'use client'
import { useState } from 'react'
import { mide } from '../diseno/mide.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { FAMILIA, PESOS } from './familia.js'
import css from './marca.module.css'

const CORTES = [
  ['versal', 'Versal', 'La raya, gorda en las mayúsculas y fina en las minúsculas. Para el nombre de una página y poco más.'],
  ['raya', 'Raya', 'Con menos líneas: solo en las mayúsculas y en los números. Para los titulares.'],
  ['lisa', 'Lisa', 'Sin raya. Para lo pequeño, los sellos y los tampones.'],
  ['billete', 'Billete', 'La raya, igual en todas las letras. Para un cartel.'],
  ['hilo', 'Hilo', 'La raya, casi un pelo. Para un cartel.'],
  ['doble', 'Doble', 'Dos rayas, una gorda y otra fina. Para un cartel.'],
  ['perla', 'Perla', 'La raya, hecha de puntos. Para un billete o un diploma.'],
]
const cerca = peso => PESOS.toSorted(([a], [b]) => Math.abs(a - peso) - Math.abs(b - peso))[0][1]

// Los siete cortes, con lo que se escriba y con el peso que se ponga
export function Familia() {
  const [texto, ponTexto] = useState('República'), [peso, ponPeso] = useState(900), [cae, ponCae] = useState('recta'), dice = texto.trim() || 'República'
  return (
    <div className={`hoja ${css.familia}`} style={{ '--peso': peso, '--cae': cae === 'recta' ? 0 : -11, '--mide': Math.max(4.5, mide(dice)) }}>
      <div className={css.mandos}>
        <label>Escribe algo<input value={texto} onChange={e => ponTexto(e.target.value)} maxLength="22" autoComplete="off" spellCheck="false" /></label>
        <label>Peso: {cerca(peso).toLowerCase()}, {peso}<input type="range" min="300" max="900" step="10" value={peso} onChange={e => ponPeso(+e.target.value)} /></label>
        <Tramos nombre="Inclinación" rotulo opciones={[['recta', 'Recta'], ['cursiva', 'Cursiva']]} vale={cae} pon={ponCae} />
      </div>
      <ul className={css.cortes}>{CORTES.map(([id, nombre, para]) => <li key={id}><div><h3>{nombre}</h3><p>{para}</p></div><div className={css.muestra}><p className={FAMILIA[id]}>{dice}</p></div></li>)}</ul>
    </div>
  )
}

// Todos los pesos, uno debajo de otro: el ancho no cambia
export const Pesos = () => (
  <ul className={css.pesos}>{PESOS.map(([peso, nombre]) => <li key={peso} style={{ '--peso': peso }}><p>{nombre} <span>{peso}</span></p><p className={FAMILIA.lisa}>Simcluster</p><p className={`${FAMILIA.lisa} ${css.cursiva}`}>Simcluster</p></li>)}</ul>
)
