import Link from 'next/link'
import { ETAPAS } from '../../lib/comun/etapas.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import panel from '../panel/panel.module.css'
import { DeConcursos, DeLaGente, Empadronados } from './RutaViva.jsx'
import css from './ruta.module.css'

const PRIMERA = ETAPAS.find(e => e.ahora).n // las de antes ya han pasado

// La hoja de ruta: una hoja con un hito por etapa, unidos por una trenza. Las de ahora van impresas y con lo que está pasando; las que faltan, en papel de borrador y a lápiz
export function Ruta() {
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="nosotros" titulo="Hoja de ruta" dice="El país se abre por etapas, en este orden" />
      <ol className={css.etapas}>
        {ETAPAS.map(({ id, n, ahora, titulo, que, decidir }) => (
          <li key={id} id={id} className={ahora ? css.ahora : n < PRIMERA ? css.hecha : css.falta} aria-current={ahora ? 'step' : undefined}>
            <div className={css.alto}>
              <p className={css.hito}><span className="oculto">Etapa</span> {n}</p>
              <p className={css.como}>{ahora ? 'Abierta' : n < PRIMERA ? 'Terminada' : 'Por llegar'}</p>
            </div>
            <h2>{titulo}</h2>
            <p className="libro">{que}</p>
            {id === 'constituyente' && <Empadronados />}
            {id === 'concursos' && <DeConcursos />}
            {decidir && <div className={css.decidir}>
              <h3>Por decidir</h3>
              <ul className="lapiz">{decidir.map(d => <li key={d}>{d}</li>)}</ul>
            </div>}
            <DeLaGente etapa={id} />
          </li>
        ))}
      </ol>
      <section className={css.otra} aria-labelledby="falta-algo">
        <div><h2 id="falta-algo">¿Falta una etapa?</h2><p>Las fechas y las reglas de cada una se hablan entre todos, y para eso están las ideas.</p></div>
        <Link className="boton" href="/ideas#idea">Proponer algo</Link>
      </section>
    </main>
  )
}
