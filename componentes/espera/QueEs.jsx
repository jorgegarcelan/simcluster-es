import Link from 'next/link'
import { AHORA, ETAPAS } from '../../lib/comun/etapas.js'
import { Muestra } from './Muestra.jsx'
import css from './quees.module.css'

const REPO = 'https://github.com/jorgegarcelan/simcluster-es'

// Lo que hay que saber antes de entrar
export function QueEs() {
  const ahora = ETAPAS.find(e => e.n === AHORA)
  return (
    <main className={css.pagina}>
      <div className={css.arriba}>
        <div>
          <h1>Un país ficticio hecho por la gente de tech e IA de España en X</h1>
          <p className={css.entrada}>Tiene bandera, 52 provincias rebautizadas y ningún Gobierno. Lo que falta se decide y se hace entre todos.</p>
        </div>
        <Muestra />
      </div>

      <section>
        <h2>Cómo se entra</h2>
        <ol>
          <li><b>Entras con X.</b> Leemos tu arroba, tu foto y tu bio. No podemos publicar nada por ti.</li>
          <li><b>Dices en qué provincia vives.</b> Sales en ella en el <Link href="/mapa">mapa</Link>.</li>
          <li><b>Te sale un cargo.</b> Lo saca una IA de OpenAI de tu bio y de tuits públicos tuyos, y no lo puede tener nadie más. Si no te convence, hay otras propuestas.</li>
        </ol>
      </section>
      <section>
        <h2>Qué es el DNIA</h2>
        <p>El Documento Nacional de Identidad Artificial. Lleva tu número de llegada, tu cargo y tu provincia, y lo puedes guardar o contar en X. No sirve para identificarse.</p>
      </section>
      <section>
        <h2>Cómo se decide</h2>
        <p>El país se abre por etapas. La de ahora es «{ahora.titulo}», y las siguientes están en la <Link href="/hoja-de-ruta">hoja de ruta</Link>.</p>
        <p>Quien ha entrado con X puede proponer <Link href="/ideas">ideas</Link> y firmar las de otras personas. Cómo se votará cada cosa está por decidir.</p>
      </section>
      <section>
        <h2>Qué se ve de ti</h2>
        <p>En el mapa, tu arroba, tu foto, tu provincia y tu cargo. En las ideas, las que propongas y las que firmes. Tus tuits y tu bio no se guardan.</p>
        <p>Desde tu DNIA puedes salir del mapa o quitarte de la lista. Al quitarte se borran también tu foto, tu cargo, tus ideas y tus firmas. El detalle está en <a href={`${REPO}/blob/main/SECURITY.md`}>Seguridad y datos</a>.</p>
      </section>
      <section>
        <h2>Quién lo hace</h2>
        <p>Lo ha empezado <a href="https://x.com/jgarcelan">@jgarcelan</a> y lo sigue quien quiera. El <a href={REPO}>código es abierto</a>: se puede mandar un cambio o <a href={`${REPO}/issues/new?template=provincia.yml`}>proponer otro nombre para una provincia</a>.</p>
        <p>No tiene que ver con el Gobierno de España.</p>
      </section>
    </main>
  )
}
