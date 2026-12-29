import Link from 'next/link'
import { embajada, ruta } from '../../lib/comun/embajadas.js'
import { heAbierto } from './cuenta.js'
import css from './embajadas.module.css'

// Sale nada más abrir una, donde se haya dicho el país: la portada o el pasaporte. e: su país
export function HasAbierto({ e }) {
  return <div role="status">{e && <div className={`hoja ${css.has}`}>
    <p>Has abierto la embajada en {embajada(e)}.</p>
    <a className="boton" href={heAbierto(e)} target="_blank" rel="noopener">Contar que la has abierto</a>
    <Link className="boton hueco" href={ruta(e)}>Ver la embajada</Link>
  </div>}</div>
}
