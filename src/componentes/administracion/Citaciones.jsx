import { MOTIVOS } from '../../lib/comun/citaciones.js'
import { Barrita } from '../panel/piezas.jsx'
import { Actividad } from './Actividad.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Titulo } from './Cosa.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const FILAS = [['citas', 'Citaciones'], ['entran', 'Han entrado']]

// Si las citaciones sirven: cuántas se hacen, con qué motivo y cuánta gente entra. Salen todos los motivos, también los que no usa nadie, que son los que habría que cambiar
export function Citaciones() {
  const { r, falla, pide } = useTrae('citaciones'), de = id => r.motivos.find(m => m.id === id) ?? { citas: 0, entran: 0 }
  const l = r ? Object.entries(MOTIVOS).map(([id, que]) => ({ id, que, ...de(id) })).sort((x, y) => y.citas - x.citas || y.entran - x.entran) : []
  return <>
    <Cabeza de="participa" titulo="Citaciones" />
    <div className={css.tablero}><section className={`hoja ${css.papel} ${r && !falla ? '' : css.todo}`} aria-labelledby="actividad">{r && !falla ? <><Actividad dias={r.dias} cifras={r.cifras} filas={FILAS} /><p className={css.explica}>Una citación es cada vez que alguien pulsa «Citar en X». Si después la publica, no se sabe. «Han entrado» son quienes han entrado con X por primera vez con el botón de su papel. No se guarda a quién se cita ni quién cita.</p></> : <><Titulo id="actividad" icono="sube">Actividad</Titulo><Estado falla={falla} r={r} pide={pide} /></>}</section>
    {r && !falla && <section className={`hoja ${css.papel} ${css.ancho}`} aria-labelledby="motivos">
      <Titulo id="motivos" icono="citaciones">Desde el principio</Titulo>
      <table className={css.tabla}>
        <thead><tr><th scope="col">Motivo</th><th scope="col">Citaciones</th><th scope="col">Han entrado</th></tr></thead>
        <tbody>{l.map(m => <tr key={m.id}><th scope="row">{m.que}</th><td><div><Barrita v={m.citas / Math.max(1, l[0].citas)} /><span>{m.citas}</span></div></td><td>{m.entran}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">Total</th><td>{r.cifras.citas.total}</td><td>{r.cifras.entran.total}</td></tr></tfoot>
      </table>
    </section>}</div>
  </>
}
