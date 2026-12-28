'use client'
import { Pie } from './Barra.jsx'
import { FUNDADORES } from './muestra.js'
import { Sello } from './Sello.jsx'
import { useVisto } from './useVisto.js'
import css from './fundadores.module.css'

const REPO = 'https://github.com/jorgegarcelan/simcluster-es'
// Los huecos del álbum son las tres maneras de entrar
const HUECOS = [
  ['Con código', 'Manda un cambio al repositorio y que se apruebe.', `${REPO}/blob/main/CONTRIBUTING.md`, 'Guía para contribuir'],
  ['Con un nombre', 'Propón uno mejor para una provincia y que se quede.', `${REPO}/issues/new?template=provincia.yml`, 'Rebautizar una provincia'],
  ['Con un artículo', 'Gana un concurso y lo tuyo entra en la Constitución.', '/v5/constitucion#moneda', 'Ver los que hay abiertos'],
]

// Un álbum de sellos, en el orden en que llegaron
export function Fundadores() {
  return (
    <>
      <main data-fondo="verde" className={css.pagina}>
        <div className={`titular ${css.titular}`}><h1>Fundadores <span>de la República</span></h1></div>
        <Tira cuantos={3} />
        <ul className={css.album}>
          {FUNDADORES.slice(3).map(([a, que], i) => <li key={a}><Sello a={a} n={i + 4} /><p><b>@{a}</b>{que}</p></li>)}
        </ul>
        <section className={css.libres} aria-labelledby="libres">
          <h2 id="libres">Quedan huecos en el álbum</h2>
          <ul>{HUECOS.map(([t, que, ruta, texto], i) => <li key={t}><div><b aria-hidden="true">{FUNDADORES.length + 1 + i}</b><p><strong>{t}</strong>{que}</p><a href={ruta}>{texto}</a></div></li>)}</ul>
        </section>
      </main>
      <Pie pagina="FUNDADORES DE LA REPUBLICA" />
    </>
  )
}

// Los primeros, en grande y con matasellos
export function Tira({ cuantos }) {
  const ref = useVisto()
  return <ul className={css.tira} ref={ref}>{FUNDADORES.slice(0, cuantos).map(([a, que, fecha], i) => <li key={a} style={{ '--golpe': `${.35 + i * .28}s` }}><Sello a={a} n={i + 1} grande fecha={fecha} /><p><b>@{a}</b>{que}</p></li>)}</ul>
}
