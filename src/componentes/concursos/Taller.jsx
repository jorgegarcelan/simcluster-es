import { useState } from 'react'
import { PORQUE } from '../../lib/comun/concursos.js'
import { METALES, TINTAS } from '../../lib/comun/dinero.js'
import { escribe, lee, LEYENDA, PARTES, pegaDiseno, ROSETA, sortea } from '../../lib/comun/disenos.js'
import { semilla } from '../../lib/comun/grabado.js'
import { cuenta, limpia, pega } from '../../lib/comun/textoDeIdea.js'
import { Billete, Moneda, MonedaEntera } from '../comun/Dinero.jsx'
import { useBorrador } from '../comun/participa.js'
import { Tramos } from '../diseno/Tramos.jsx'
import css from './taller.module.css'

const GUIAS = { puntas: 'Pétalos', cruce: 'Trama', hondura: 'Relieve' }
const gota = color => <i className={css.gota} style={{ background: color }} />

// Donde se diseñan la moneda y el billete. Lo puede usar cualquiera; para presentarlo hay que haber entrado. yo: quién eres. nombre: cómo se llama la moneda. falta: por qué hay que volver a entrar
export function Taller({ yo, dentro, nombre, presenta, falta }) {
  const [texto, ponTexto] = useBorrador('diseno-texto'), [porque, ponPorque] = useBorrador('diseno-porque')
  const [d, ponD] = useState(() => lee(texto) ?? sortea(semilla(yo?.a.toLowerCase() ?? 'simcluster'))), [cruz, ponCruz] = useState(false), [mal, ponMal] = useState(''), [ocupado, ponOcupado] = useState(false)
  // cara: la que hay que mirar para ver el cambio
  const cambia = (x, cara) => { const n = { ...d, ...x }; ponD(n); ponTexto(escribe(n)); ponMal(''); if (cara !== undefined) ponCruz(cara === 'cruz') }
  const elige = (parte, cara, dibuja = id => PARTES[parte][id]) => ({ opciones: Object.keys(PARTES[parte]).map(id => [id, dibuja(id)]), vale: d[parte], pon: id => cambia({ [parte]: id }, cara) })
  const manda = async e => {
    e.preventDefault(); if (!dentro) return
    const t = escribe({ ...d, leyenda: limpia(d.leyenda) }), p = limpia(porque), no = pegaDiseno(t) ?? (p && pega(p, PORQUE)); if (no) return ponMal(no)
    ponOcupado(true); ponMal(''); const fallo = await presenta({ texto: t, porque: p }); ponOcupado(false); if (fallo) ponMal(fallo); else { ponTexto(''); ponPorque('') }
  }
  const sobran = [[d.leyenda, LEYENDA], [porque, PORQUE]].map(([v, { max }]) => cuenta(limpia(v)) - max).find(n => n > 0)

  return (
    <form className={css.taller} noValidate onSubmit={manda}>
      <section className={css.pieza}>
        <div className={css.vista}><MonedaEntera d={d} nombre={nombre} cruz={cruz} vuelta={() => ponCruz(!cruz)} className={css.moneda} /></div>
        <div className={css.mandos}>
          <h2>La moneda</h2>
          <Tramos nombre="Motivo" className={css.motivos} {...elige('motivo', 'cara', id => <><Moneda d={{ ...d, motivo: id, forma: 'redonda' }} sola aria-hidden="true" /><span className="oculto">{PARTES.motivo[id]}</span></>)} />
          <Tramos nombre="Metal" rotulo {...elige('metal', undefined, id => <>{gota(id === 'dos' ? `linear-gradient(90deg,${METALES.oro[0]} 50%,${METALES.plata[0]} 50%)` : METALES[id][0])}{PARTES.metal[id]}</>)} />
          <Tramos nombre="Forma" rotulo {...elige('forma')} />
          <Tramos nombre="Cuánto vale" rotulo {...elige('vale', 'cruz')} />
        </div>
      </section>

      <section className={css.pieza}>
        <div className={css.vista}><Billete d={d} nombre={nombre} de={yo} suelta /></div>
        <div className={css.mandos}>
          <h2>El billete</h2>
          <Tramos nombre="Tinta" rotulo {...elige('tinta', undefined, id => <>{gota(TINTAS[id][0])}{PARTES.tinta[id]}</>)} />
          <Tramos nombre="Cuánto vale" rotulo {...elige('billete')} />
          <fieldset className={css.guias}>
            <legend>Roseta</legend>
            {Object.entries(GUIAS).map(([p, dice]) => <label key={p}>{dice}<input type="range" min={ROSETA[p][0]} max={ROSETA[p][1]} value={d[p]} onChange={e => cambia({ [p]: +e.target.value })} /></label>)}
          </fieldset>
        </div>
        <div className={`hoja ${css.firma}`}>
          <div>
            <label htmlFor="leyenda">Leyenda</label>
            <input id="leyenda" type="text" autoComplete="off" value={d.leyenda} aria-describedby="nota" onChange={e => cambia({ leyenda: e.target.value }, 'cara')} />
          </div>
          <div>
            <label htmlFor="porque">Por qué <span>(si quieres)</span></label>
            <input id="porque" type="text" autoComplete="off" value={porque} aria-describedby="nota" onChange={e => { ponPorque(e.target.value); ponMal('') }} />
          </div>
          <div className={css.manda}>
            {dentro ? <button className="boton" disabled={ocupado}>Presentar mi diseño</button> : <a className="boton" href="/api/x">Entrar con X para presentarlo</a>}
            <button className="boton hueco" type="button" onClick={() => cambia(sorteado(d.leyenda), 'cara')}>Otro al azar</button>
            <p id="nota" role="status" className={mal ? 'mal' : ''}>{mal || (sobran ? `Sobran ${sobran} caracteres.` : dentro ? `La leyenda va grabada en la moneda. Hasta ${LEYENDA.max} caracteres.` : falta ?? 'Tu diseño se queda guardado en esta pestaña mientras entras.')}</p>
          </div>
        </div>
      </section>
    </form>
  )
}
const sorteado = leyenda => ({ ...sortea(Math.floor(Math.random() * 2 ** 32)), leyenda })
