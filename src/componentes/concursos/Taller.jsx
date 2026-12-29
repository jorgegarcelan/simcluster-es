import { useEffect, useRef, useState } from 'react'
import { pegaEn } from '../../lib/comun/concursos.js'
import { estampa, METALES, TINTAS } from '../../lib/comun/dinero.js'
import { delBillete, escribe, lee, LEYENDA, PARTES, ROSETA, sortea, VALORES } from '../../lib/comun/disenos.js'
import { semilla } from '../../lib/comun/grabado.js'
import { limpia } from '../../lib/comun/textoDeIdea.js'
import { BilleteEntero, Moneda, MonedaEntera } from '../comun/Dinero.jsx'
import { useBorrador } from '../comun/participa.js'
import { useFoto } from '../comun/useFoto.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { deLienzo } from './encoge.js'
import css from './taller.module.css'

const GUIAS = { puntas: 'Pétalos', cruce: 'Trama', hondura: 'Relieve' }
const gota = color => <i className={css.gota} style={{ background: color }} />

// Donde dibuja su moneda y sus ocho billetes quien no tiene imágenes que presentar. c: el concurso. yo: quién eres. llama: cómo se llama la moneda, que es lo mismo que pone en el formulario. pon: recibe las imágenes, cada una con el nombre que lleva impreso
export function Taller({ c, yo, llama, ponLlama, pon, cierra }) {
  const caja = useRef(null), campo = useRef(null), escrito = limpia(llama), nombre = escrito.slice(0, c.largo.max), foto = useFoto(yo.a, yo.ver), [texto, ponTexto] = useBorrador('taller')
  const [d, ponD] = useState(() => lee(texto) ?? sortea(semilla(yo.a.toLowerCase()))), [cruz, ponCruz] = useState(false), [dorso, ponDorso] = useState(false), [cual, ponCual] = useState(VALORES[0]), [ocupado, ponOcupado] = useState(false), [mal, ponMal] = useState('')
  useEffect(() => { caja.current.showModal() }, [])
  // caras: las que hay que mirar para ver el cambio, { cruz, dorso }
  const cambia = (x, caras = {}) => { const n = { ...d, ...x }; ponD(n); ponTexto(escribe(n)); ponCruz(caras.cruz ?? cruz); ponDorso(caras.dorso ?? dorso) }
  // donde: si es de un solo billete, de cuál
  const elige = (parte, caras, dibuja = id => PARTES[parte][id], donde = '') => ({ opciones: Object.keys(PARTES[parte]).map(id => [id, dibuja(id)]), vale: d[parte + donde], pon: id => cambia({ [parte + donde]: id }, caras) })
  // Sin nombre no se dibujan: va impreso, y en una imagen ya no se puede cambiar
  const usa = async () => {
    const no = escrito ? pegaEn(c, escrito) : 'Falta el nombre de la moneda.'; if (no) { ponMal(no); return campo.current.focus() }
    ponOcupado(true); ponMal('')
    try { pon(await Promise.all((await estampa({ ...d, leyenda: limpia(d.leyenda) }, { nombre, a: yo.a, foto })).map(async cv => ({ ...await deLienzo(cv), nombre: escrito })))); caja.current.close() } catch { ponMal('No se han podido guardar. Prueba otra vez.'); ponOcupado(false) }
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
            <div className={css.campo}>
              <label htmlFor="llama">{c.pide}</label>
              <input ref={campo} id="llama" type="text" autoComplete="off" value={llama} aria-describedby="nota-taller" onChange={e => { ponLlama(e.target.value); ponMal(''); ponCruz(true); ponDorso(false) }} />
            </div>
            <Tramos nombre="Motivo" className={css.motivos} {...elige('motivo', { cruz: false, dorso: false }, id => <><Moneda d={{ ...d, motivo: id, forma: 'redonda' }} sola aria-hidden="true" /><span className="oculto">{PARTES.motivo[id]}</span></>)} />
            <Tramos nombre="Metal" rotulo {...elige('metal', undefined, id => <>{gota(id === 'dos' ? `linear-gradient(90deg,${METALES.oro[0]} 50%,${METALES.plata[0]} 50%)` : METALES[id][0])}{PARTES.metal[id]}</>)} />
            <Tramos nombre="Forma" rotulo {...elige('forma')} />
            <Tramos nombre="Cuánto vale" rotulo {...elige('vale', { cruz: true })} />
          </div>
        </section>

        <section className={css.pieza}>
          <div className={css.vista}><BilleteEntero d={delBillete(d, cual)} nombre={nombre} de={yo} dorso={dorso} vuelta={() => ponDorso(!dorso)} className={css.billete} /></div>
          <div className={css.mandos}>
            <h3>Los billetes</h3>
            <Tramos nombre="Son ocho. Elige cuál cambias" rotulo opciones={VALORES.map(v => [v, <>{gota(TINTAS[d[`tinta${v}`]][0])}{v}</>])} vale={cual} pon={ponCual} />
            <Tramos nombre={`Tinta del de ${cual}`} rotulo {...elige('tinta', undefined, id => <>{gota(TINTAS[id][0])}{PARTES.tinta[id]}</>, cual)} />
            <Tramos nombre={`Reverso del de ${cual}`} rotulo {...elige('reverso', { dorso: true }, undefined, cual)} />
            <fieldset className={css.guias}>
              <legend>Roseta de los ocho</legend>
              {Object.entries(GUIAS).map(([p, dice]) => <label key={p}>{dice}<input type="range" min={ROSETA[p][0]} max={ROSETA[p][1]} value={d[p]} onChange={e => cambia({ [p]: +e.target.value })} /></label>)}
            </fieldset>
            <div className={css.campo}>
              <label htmlFor="leyenda">Lo que pone en la moneda y en los billetes <span>(si quieres)</span></label>
              <input id="leyenda" type="text" autoComplete="off" maxLength={LEYENDA} value={d.leyenda} onChange={e => cambia({ leyenda: e.target.value }, { cruz: false })} />
            </div>
          </div>
        </section>
      </div>
      <div className={css.pie}>
        <button className="boton" type="button" disabled={ocupado} onClick={usa}>{ocupado ? 'Dibujando…' : 'Usar estos dibujos'}</button>
        <button className="boton hueco" type="button" onClick={() => cambia({ ...sortea(Math.floor(Math.random() * 2 ** 32)), leyenda: d.leyenda }, { cruz: false, dorso: false })}>Otros al azar</button>
        <p id="nota-taller" role="status" className="mal">{mal}</p>
      </div>
    </dialog>
  )
}
