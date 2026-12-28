import { useId } from 'react'
import css from './tramos.module.css'

// Elegir una entre pocas, con todas a la vista. nombre: qué se elige. Solo lo oye quien no lo ve, salvo con «rotulo». opciones: [[valor, texto]…]
export function Tramos({ nombre, rotulo, opciones, vale, pon, className = '' }) {
  const grupo = useId()
  return (
    <fieldset className={`${css.tramos} ${className}`}>
      <legend className={rotulo ? '' : 'oculto'}>{nombre}</legend>
      {opciones.map(([id, texto]) => <label key={id}><input type="radio" name={grupo} checked={id === vale} onChange={() => pon(id)} />{texto}</label>)}
    </fieldset>
  )
}
