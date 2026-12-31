import { useId } from 'react'
import css from './tramos.module.css'

// Elegir una entre pocas, con todas a la vista. nombre: qué se elige. Solo lo oye quien no lo ve, salvo con «rotulo». opciones: [[valor, texto, cuántas]…]. lista: una debajo de otra, para cuando son muchas o largas
export function Tramos({ nombre, rotulo, lista, opciones, vale, pon, className = '' }) {
  const grupo = useId()
  return (
    <fieldset className={`${css.tramos} ${lista ? css.lista : ''} ${className}`}>
      <legend className={rotulo ? '' : 'oculto'}>{nombre}</legend>
      {opciones.map(([id, texto, n]) => <label key={id}><input type="radio" name={grupo} checked={id === vale} onChange={() => pon(id)} />{texto}{n > 0 && <b> {n}</b>}</label>)}
    </fieldset>
  )
}
