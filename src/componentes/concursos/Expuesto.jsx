import { useState } from 'react'
import { estampa } from '../../lib/comun/dinero.js'
import { Billete, MonedaEntera } from '../comun/Dinero.jsx'
import { guarda as baja } from '../comun/guarda.js'
import { useFoto } from '../comun/useFoto.js'
import css from './taller.module.css'

// Un diseño ya hecho, con la moneda y el billete a su tamaño. de: de quién es. guarda: si se puede guardar la imagen, para enseñarla
export function Expuesto({ d, de, nombre, guarda, children }) {
  const [cruz, ponCruz] = useState(false), foto = useFoto(guarda && de?.a, de?.ver)
  return (
    <div className={`${css.taller} ${css.expuesto}`}>
      <div className={css.vista}><MonedaEntera d={d} nombre={nombre} cruz={cruz} vuelta={() => ponCruz(!cruz)} className={css.moneda} /></div>
      <div className={css.vista}><Billete d={d} nombre={nombre} de={de} suelta={guarda} /></div>
      <div className={css.dice}>{children}{guarda && <button className="boton hueco" type="button" onClick={async () => baja(await estampa(d, { nombre, a: de.a, foto }), `dinero-${de.a}`)}>Guardar la imagen</button>}</div>
    </div>
  )
}
