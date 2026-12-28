import { useEffect, useRef, useState } from 'react'
import { estampa, METALES, TINTAS } from '../../lib/comun/dinero.js'
import { escribe, lee, LEYENDA, PARTES, ROSETA, sortea } from '../../lib/comun/disenos.js'
import { semilla } from '../../lib/comun/grabado.js'
import { limpia } from '../../lib/comun/textoDeIdea.js'
import { Billete, Moneda, MonedaEntera } from '../comun/Dinero.jsx'
import { useBorrador } from '../comun/participa.js'
import { useFoto } from '../comun/useFoto.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { deLienzo } from './encoge.js'
import css from './taller.module.css'

const GUIAS = { puntas: 'Pétalos', cruce: 'Trama', hondura: 'Relieve' }
const gota = color => <i className={css.gota} style={{ background: color }} />

// Donde dibuja su moneda y su billete quien no tiene imágenes que presentar. yo: quién eres. nombre: cómo se llama la moneda. pon: recibe las dos imágenes
export function Taller({ yo, nombre, pon, cierra }) {
  const caja = useRef(null), foto = useFoto(yo.a, yo.ver), [texto, ponTexto] = useBorrador('taller')
  const [d, ponD] = useState(() => lee(texto) ?? sortea(semilla(yo.a.toLowerCase()))), [cruz, ponCruz] = useState(false), [ocupado, ponOcupado] = useState(false), [mal, ponMal] = useState(false)
  useEffect(() => { caja.current.showModal() }, [])
  // cara: la que hay que mirar para ver el cambio
  const cambia = (x, cara) => { const n = { ...d, ...x }; ponD(n); ponTexto(escribe(n)); if (cara !== undefined) ponCruz(cara === 'cruz') }
  const elige = (parte, cara, dibuja = id => PARTES[parte][id]) => ({ opciones: Object.keys(PARTES[parte]).map(id => [id, dibuja(id)]), vale: d[parte], pon: id => cambia({ [parte]: id }, cara) })
  const usa = async () => {
    ponOcupado(true); ponMal(false)
    try { pon(await Promise.all((await estampa({ ...d, leyenda: limpia(d.leyenda) }, { nombre, a: yo.a, foto })).map(deLienzo))); caja.current.close() } catch { ponMal(true); ponOcupado(false) }
  }

  return (
    <dialog ref={caja} className={`mesa ${css.caja}`} aria-labelledby="taller" onClose={cierra}>
      <div className={css.cabeza}>
        <h2 id="taller">El taller</h2>
        <button className="redondo" type="button" aria-label="Cerrar el taller" onClick={() => caja.current.close()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </div>
      <div className={css.taller}>
        <section className={css.pieza}>
          <div className={css.vista}><MonedaEntera d={d} nombre={nombre} cruz={cruz} vuelta={() => ponCruz(!cruz)} className={css.moneda} /></div>
          <div className={css.mandos}>
            <h3>La moneda</h3>
            <Tramos nombre="Motivo" className={css.motivos} {...elige('motivo', 'cara', id => <><Moneda d={{ ...d, motivo: id, forma: 'redonda' }} sola aria-hidden="true" /><span className="oculto">{PARTES.motivo[id]}</span></>)} />
            <Tramos nombre="Metal" rotulo {...elige('metal', undefined, id => <>{gota(id === 'dos' ? `linear-gradient(90deg,${METALES.oro[0]} 50%,${METALES.plata[0]} 50%)` : METALES[id][0])}{PARTES.metal[id]}</>)} />
            <Tramos nombre="Forma" rotulo {...elige('forma')} />
            <Tramos nombre="Cuánto vale" rotulo {...elige('vale', 'cruz')} />
          </div>
        </section>

        <section className={css.pieza}>
          <div className={css.vista}><Billete d={d} nombre={nombre} de={yo} suelta /></div>
          <div className={css.mandos}>
            <h3>El billete</h3>
            <Tramos nombre="Tinta" rotulo {...elige('tinta', undefined, id => <>{gota(TINTAS[id][0])}{PARTES.tinta[id]}</>)} />
            <Tramos nombre="Cuánto vale" rotulo {...elige('billete')} />
            <fieldset className={css.guias}>
              <legend>Roseta</legend>
              {Object.entries(GUIAS).map(([p, dice]) => <label key={p}>{dice}<input type="range" min={ROSETA[p][0]} max={ROSETA[p][1]} value={d[p]} onChange={e => cambia({ [p]: +e.target.value })} /></label>)}
            </fieldset>
            <div className={css.leyenda}>
              <label htmlFor="leyenda">Lo que pone en los dos</label>
              <input id="leyenda" type="text" autoComplete="off" maxLength={LEYENDA} value={d.leyenda} onChange={e => cambia({ leyenda: e.target.value }, 'cara')} />
            </div>
          </div>
        </section>
      </div>
      <div className={css.pie}>
        <button className="boton" type="button" disabled={ocupado} onClick={usa}>Usar estos dibujos</button>
        <button className="boton hueco" type="button" onClick={() => cambia({ ...sortea(Math.floor(Math.random() * 2 ** 32)), leyenda: d.leyenda }, 'cara')}>Otros al azar</button>
        <p role="status" className="mal">{mal && 'No se han podido guardar. Prueba otra vez.'}</p>
      </div>
    </dialog>
  )
}
