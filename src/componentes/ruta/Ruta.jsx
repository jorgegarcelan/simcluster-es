import { ETAPAS } from '../../lib/comun/etapas.js'
import { DeConcursos, DeLaGente, Empadronados } from './RutaViva.jsx'
import css from './ruta.module.css'

const PRIMERA = ETAPAS.find(e => e.ahora).n // las de antes ya han pasado

// La hoja de ruta: un hito por etapa. Los de ahora van llenos, y los que faltan, huecos
export function Ruta() {
  return (
    <main className={css.pagina}>
      <h1>Hoja de ruta</h1>
      <p className={css.entrada}>El país se abre por etapas, en este orden. Las fechas y las reglas de cada una se hablan entre todos, y para eso están las ideas.</p>
      <ol className={css.etapas}>
        {ETAPAS.map(({ id, n, ahora, titulo, que, decidir }) => (
          <li key={id} id={id} className={ahora ? css.ahora : n < PRIMERA ? css.hecha : ''} aria-current={ahora ? 'step' : undefined}>
            <p className={css.hito}><span>Etapa</span> {n}</p>
            <div className={css.que}>
              <h2>{titulo}</h2>
              <p>{que}</p>
              {id === 'constituyente' && <Empadronados />}
              {id === 'concursos' && <DeConcursos />}
            </div>
            {decidir && <div className={css.decidir}>
              <h3>Por decidir</h3>
              <ul>{decidir.map(d => <li key={d}>{d}</li>)}</ul>
            </div>}
            <div className={css.gente}><DeLaGente etapa={id} /></div>
          </li>
        ))}
      </ol>
    </main>
  )
}
