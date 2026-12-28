import Link from 'next/link'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import css from './portada.module.css'

// Los trámites: cada cosa que puedes cambiar de tu DNIA, con lo que hay ahora
export function Ficha({ lista }) {
  const { r, ocupado, abierto } = lista, { k, sitio, p } = r, boton = (hace, texto, mas) => <button className="enlace" type="button" onClick={hace} {...mas}>{texto}</button>
  return (
    <fieldset className={css.ficha} disabled={ocupado} aria-label="Cambiar tu DNIA">
      {!sitio && k && (r.otro || r.quedan > 0) && <p><span>Tu cargo</span>{r.otro && boton(lista.otroCargo, 'Otro cargo', { id: 'otro' })}{r.quedan > 0 && abierto !== 'cargo' && boton(() => lista.abre('cargo'), 'Pegar otro tuit')}</p>}
      {!sitio && p && <p><span>Vives en {PROVINCIAS[p]?.[1]}</span>{boton(() => lista.abre('sitio'), 'Cambiar provincia')}</p>}
      {!sitio && p && <p><span>{r.m ? 'Sales en el mapa' : 'No sales en el mapa'}</span><Link href={`/mapa?p=${p}`}>Ver el mapa</Link>{boton(() => lista.muestra(!r.m), r.m ? 'Quitarme del mapa' : 'Salir en el mapa')}</p>}
      <p><span>Estás en la lista</span>{boton(lista.quita, 'Quitarme de la lista')}</p>
    </fieldset>
  )
}
