import { MENSAJES } from '../../lib/comun/postales.js'
import { Barrita } from '../panel/piezas.jsx'
import { Actividad } from './Actividad.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Titulo } from './Cosa.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const FILAS = [['postales', 'Postales']]

// Si la gente se escribe: cuántas postales hay y con qué mensaje. Salen todos los mensajes, también los que no usa nadie, que son los que habría que cambiar
export function Postales() {
  const { r, falla, pide } = useTrae('postales'), l = r ? Object.entries(MENSAJES).map(([id, que]) => ({ id, que, n: r.mensajes.find(m => m.id === id)?.n ?? 0 })).sort((x, y) => y.n - x.n) : []
  return <>
    <Cabeza de="participa" titulo="Postales" />
    <div className={css.tablero}><section className={`hoja ${css.papel} ${r && !falla ? '' : css.todo}`} aria-labelledby="actividad">{r && !falla ? <><Actividad dias={r.dias} cifras={r.cifras} filas={FILAS} /><p className={css.explica}>Las que hay ahora. Las que se han roto y las de quien se ha ido de la lista no cuentan. Quién escribe a quién no se ve desde aquí.</p></> : <><Titulo id="actividad" icono="postales">Postales</Titulo><Estado r={r} falla={falla} pide={pide} /></>}</section>
    {r && !falla && <section className={`hoja ${css.papel} ${css.ancho}`} aria-labelledby="mensajes">
      <Titulo id="mensajes" icono="postales">Qué se dicen</Titulo>
      <table className={css.tabla}>
        <thead><tr><th scope="col">Mensaje</th><th scope="col">Postales</th></tr></thead>
        <tbody>{l.map(m => <tr key={m.id}><th scope="row">{m.que}</th><td><div><Barrita v={m.n / Math.max(1, l[0].n)} /><span>{m.n}</span></div></td></tr>)}</tbody>
        <tfoot><tr><th scope="row">Total</th><td>{r.cifras.postales.total}</td></tr></tfoot>
      </table>
    </section>}</div>
  </>
}
