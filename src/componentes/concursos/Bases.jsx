import { useRef, useState } from 'react'
import { encargo, pasos, reglas } from '../../lib/comun/bases.js'
import { esDinero } from '../../lib/comun/concursos.js'
import panel from '../panel/panel.module.css'
import css from './bases.module.css'

// Lo que hay que saber para presentarse a un concurso: los pasos, las reglas, el ejemplo, las plantillas y el encargo para un agente de IA
export function Bases({ c }) {
  const texto = useRef(null), [dice, ponDice] = useState('')
  const copia = async () => {
    try { await navigator.clipboard.writeText(encargo(c)); ponDice('Copiado. Pégalo en tu agente.') }
    catch { texto.current.focus(); getSelection().selectAllChildren(texto.current); ponDice('El navegador no ha dejado copiarlo. Está marcado: cópialo tú.') }
  }
  return (
    <section aria-labelledby="bases">
      <div className={panel.rotulo}><h2 id="bases" className={css.titulo}>Bases del concurso</h2></div>
      <div className={`${panel.tablero} ${css.bases}`}>
        <section className={`${panel.tarjeta} ${css.pasos}`}>
          <h3>Cómo presentarse</h3>
          <ol>{pasos(c).map(p => <li key={p}>{p}</li>)}</ol>
        </section>
        <section className={`${panel.tarjeta} ${css.reglas}`}>
          <h3>Las reglas</h3>
          <ul>{reglas(c).map(r => <li key={r}>{r}</li>)}</ul>
        </section>

        {c.ejemplo && <section className={`${panel.tarjeta} ${css.ejemplo}`}>
          <h3>{esDinero(c) ? 'Un ejemplo de serie' : 'Un ejemplo'}</h3>
          <p>{esDinero(c) && 'Está hecho en el taller de esta página. '}El tuyo no tiene que parecerse.</p>
          <ul className={css.plantillas}>{c.ejemplo.map(({ id, titulo, mide: [width, height] }) => (
            <li key={id}><a href={`/plantillas/${id}.webp`}><img src={`/plantillas/${id}.webp`} width={width} height={height} alt={esDinero(c) ? `${titulo} de ocho billetes de ejemplo` : `${titulo}, de ejemplo`} loading="lazy" decoding="async" /></a><h4>{titulo}</h4></li>
          ))}</ul>
        </section>}

        {c.plantillas && <section className={`${panel.tarjeta} ${css.bajables}`}>
          <h3 id="plantillas">Plantillas</h3>
          <p>El PNG es para dibujar encima o dárselo a una IA que haga imágenes. El SVG, para programas de diseño y para agentes que escriben código.</p>
          <ul className={css.plantillas}>{c.plantillas.map(({ id, titulo, mide: [width, height] }) => (
            <li key={id}>
              <img className={width === height ? css.cuadrada : undefined} src={`/plantillas/${id}.svg`} width={width} height={height} alt="" loading="lazy" decoding="async" />
              <h4>{titulo}</h4>
              <p>{width} × {height} px</p>
              <div className={css.bajar}>{['PNG', 'SVG'].map(f => <a key={f} className="boton hueco" href={`/plantillas/${id}.${f.toLowerCase()}`} download={`simcluster-${id}.${f.toLowerCase()}`} aria-label={`Bajar ${f}: ${titulo}`}>{f}</a>)}</div>
            </li>
          ))}</ul>
        </section>}

        <section className={`${panel.tarjeta} ${css.agente}`}>
          <div>
            <h3>Encárgaselo a un agente de IA</h3>
            <p>Lleva las reglas{c.imagenes && ', las medidas'}{c.plantillas && ', las plantillas'} y cómo trabajar contigo. Cópialo y pégalo en el agente que uses.</p>
            <button className="boton" type="button" onClick={copia}>Copiar para un agente de IA</button>
            <p role="status" className={css.dice}>{dice}</p>
          </div>
          <pre ref={texto} tabIndex={0} role="region" aria-label="El encargo para el agente">{encargo(c)}</pre>
        </section>
      </div>
    </section>
  )
}
