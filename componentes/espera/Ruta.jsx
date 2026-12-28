import { AHORA, ETAPAS } from '../../lib/comun/etapas.js'
import { DeLaGente, Empadronados } from './RutaViva.jsx'
import css from './ruta.module.css'

// La hoja de ruta: un hito por etapa. El de ahora va lleno, y los que faltan, huecos
export function Ruta() {
  return (
    <main className={css.pagina}>
      <h1>Hoja de ruta</h1>
      <p className={css.entrada}>El país se abre por etapas, en este orden. Las fechas y las reglas de cada una se hablan entre todos, y para eso están las ideas.</p>
      <ol className={css.etapas}>
        {ETAPAS.map(({ n, titulo, que, decidir }) => (
          <li key={n} id={`etapa-${n}`} className={n === AHORA ? css.ahora : n < AHORA ? css.hecha : ''} aria-current={n === AHORA ? 'step' : undefined}>
            <p className={css.hito}><span>Etapa</span> {n}</p>
            <div className={css.que}>
              <h2>{titulo}</h2>
              <p>{que}</p>
              {n === AHORA && <Empadronados />}
            </div>
            {decidir && <div className={css.decidir}>
              <h3>Por decidir</h3>
              <ul>{decidir.map(d => <li key={d}>{d}</li>)}</ul>
            </div>}
            <div className={css.gente}><DeLaGente etapa={n} /></div>
          </li>
        ))}
      </ol>
    </main>
  )
}
