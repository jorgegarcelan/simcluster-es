'use client'
import { useId, useState } from 'react'
import { mide } from '../diseno/mide.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { FAMILIA, PESOS } from './familia.js'
import css from './marca.module.css'

const CORTES = [
  ['versal', 'Versal', 'Para el nombre de una página y poco más. La raya va gorda en las mayúsculas y fina en las minúsculas.'],
  ['raya', 'Raya', 'Para los titulares. Con menos líneas: solo en las mayúsculas y en los números.'],
  ['lisa', 'Lisa', 'Para lo pequeño, los sellos y los tampones. Sin raya.'],
  ['billete', 'Billete', 'Para un cartel. La raya, igual en todas las letras.'],
  ['hilo', 'Hilo', 'Para un cartel. La raya, casi un pelo.'],
  ['doble', 'Doble', 'Para un cartel. Dos rayas, una gorda y otra fina.'],
  ['perla', 'Perla', 'Para un billete o un diploma. La raya, hecha de puntos.'],
]
const cerca = peso => PESOS.toSorted(([a], [b]) => Math.abs(a - peso) - Math.abs(b - peso))[0][1]

// Buril para probarla: lo que se escriba, en el corte, el peso y la inclinación que se elijan
export function Familia() {
  const [texto, ponTexto] = useState('República'), [corte, ponCorte] = useState('versal'), [peso, ponPeso] = useState(900), [cae, ponCae] = useState('recta'), dice = texto.trim() || 'República', grupo = useId()
  return (
    <div className={css.probador} style={{ '--peso': peso, '--cae': cae === 'recta' ? 0 : -11, '--mide': Math.max(4.5, mide(dice)) }}>
      <div className={css.mandos}>
        <label>Escribe algo<input value={texto} onChange={e => ponTexto(e.target.value)} maxLength="22" autoComplete="off" spellCheck="false" /></label>
        <label>Peso: {cerca(peso).toLowerCase()}, {peso}<input type="range" min="300" max="900" step="10" value={peso} onChange={e => ponPeso(+e.target.value)} /></label>
        <Tramos nombre="Inclinación" rotulo opciones={[['recta', 'Recta'], ['cursiva', 'Cursiva']]} vale={cae} pon={ponCae} />
      </div>
      <div className={`noche ${css.escena}`}>
        <p className={FAMILIA[corte]}><i className={css.pauta} />{dice}</p>
        <p>{CORTES.find(([id]) => id === corte)[2]}</p>
      </div>
      <fieldset className={css.cortes}>
        <legend className="oculto">Corte</legend>
        {CORTES.map(([id, nombre]) => <label key={id}><input type="radio" name={grupo} checked={id === corte} onChange={() => ponCorte(id)} /><span className={FAMILIA[id]} aria-hidden="true">Ra</span>{nombre}</label>)}
      </fieldset>
    </div>
  )
}

// Todos los pesos, uno debajo de otro: el ancho no cambia
export const Pesos = () => (
  <ul className={css.pesos}>{PESOS.map(([peso, nombre]) => <li key={peso} style={{ '--peso': peso }}><p>{nombre} <span>{peso}</span></p><p className={FAMILIA.lisa}>Simcluster</p><p className={`${FAMILIA.lisa} ${css.cursiva}`}>Simcluster</p></li>)}</ul>
)
