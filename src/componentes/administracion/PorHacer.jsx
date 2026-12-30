import Link from 'next/link'
import { cierra, concurso } from '../../lib/comun/concursos.js'
import { Icono } from '../diseno/Icono.jsx'
import { Titulo } from './Cosa.jsx'
import { COMO, cuanto, SERVICIOS, TOPES } from './EstadoWeb.jsx'
import { Estado } from './useTrae.jsx'
import css from './panel.module.css'

const CASI = .8 // desde cuándo se avisa de que un tope se está llenando
const son = (n, una, varias) => n === 1 ? `1 ${una}` : `${n} ${varias}`

// Cada cosa: [el icono, lo que pasa, a dónde lleva]. Primero lo que ha dejado de funcionar, después lo que nadie más va a hacer y al final lo que falta por mirar
function cosas({ acaban, apuntar = [], sinCargo }, cuantas, estado, fuera) {
  const titulo = id => `«${concurso(id).titulo}»`, copias = estado?.copias, nuevas = (s, una, varias) => cuantas(s) > 0 && [s, son(cuantas(s), una, varias), s]
  return [
    ...(fuera?.servicios ?? []).filter(s => s.como !== 'bien').map(s => ['estado', `${SERVICIOS[s.id]}: ${COMO[s.como].toLowerCase()}`, 'estado']),
    copias?.falta && ['estado', copias.t ? 'Falta la copia de esta noche' : 'No hay ninguna copia', 'estado'],
    ...(estado?.topes ?? []).filter(t => t.van >= t.de * CASI).map(t => ['estado', `${TOPES[t.que]}: ${cuanto(t)} de hoy`, 'estado']),
    ...apuntar.map(id => ['concursos', `${titulo(id)} se ha cerrado y falta apuntar qué ha ganado`, 'concursos']),
    ...acaban.map(c => ['concursos', `${titulo(c.id)} se cierra el ${cierra(c)}`, 'concursos']),
    nuevas('concursos', 'candidatura sin mirar', 'candidaturas sin mirar'), nuevas('ideas', 'idea sin mirar', 'ideas sin mirar'), nuevas('personas', 'persona nueva', 'personas nuevas'),
    sinCargo > 0 && ['firma', son(sinCargo, 'persona no tiene cargo', 'personas no tienen cargo'), 'personas?quienes=sincargo'],
  ].filter(Boolean)
}

// Lo que pide que alguien haga algo, y dónde se hace. Va en amarillo mientras quede algo. espera: lo del equipo. estado y fuera: cómo está la web, que solo lo ve quien la lleva, y no se dice que está todo hecho hasta saberlo
export function PorHacer({ espera: { r, falla, pide }, nuevo, estado, fuera, lleva }) {
  const l = r ? cosas(r, nuevo.cuantas, estado.r, fuera.r) : [], sabe = !lleva || (estado.r || estado.falla) && (fuera.r || fuera.falla)
  const queda = l.length > 0 && !falla
  return (
    <section className={`hoja ${css.papel} ${queda ? css.toca : ''}`} aria-labelledby="hacer">
      <Titulo id="hacer" icono="hecho">Por hacer</Titulo>
      {queda ? <ul className={css.hacer}>{l.map(([icono, dice, va]) => <li key={dice}><Link href={`/administracion/${va}`}><Icono de={icono} />{dice}<Icono de="va" /></Link></li>)}</ul>
        : <Estado falla={falla} r={sabe ? r : null} pide={pide} nada="Nada. Está todo al día." />}
    </section>
  )
}
