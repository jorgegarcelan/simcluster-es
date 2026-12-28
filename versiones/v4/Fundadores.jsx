'use client'
import { useEffect, useRef } from 'react'
import { grabado } from '../../lib/comun/grabado.js'
import { Pie } from './Barra.jsx'
import { FUNDADORES } from './muestra.js'
import { Firma } from './Papel.jsx'
import css from './fundadores.module.css'

const REPO = 'https://github.com/jorgegarcelan/simcluster-es'
// Una orla: arriba, quienes empezaron; debajo, el resto por orden de llegada
export function Fundadores() {
  return (
    <>
      <main>
        <div className="titular"><h1>Fundadores de la República</h1></div>
        <div className="pliego">
          <p className={`caslon ${css.entrada}`}>Quienes han hecho algo que hoy está en el país. Salen en el orden en que llegaron.</p>
          <ul className={css.orla}>{FUNDADORES.map(([a, que], i) => <Fundador key={a} a={a} que={que} grande={i < 3} />)}</ul>
          <section className={css.llega}>
            <h2>Cómo se llega a fundar la República</h2>
            <ul>
              <li><b>Con código.</b> Manda un cambio al repositorio y que se apruebe. <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>Guía para contribuir</a></li>
              <li><b>Con un nombre.</b> Propón uno mejor para una provincia y que se quede. <a href={`${REPO}/issues/new?template=provincia.yml`}>Rebautizar una provincia</a></li>
              <li><b>Con un artículo.</b> Gana un concurso y lo tuyo entra en la Constitución. <a href="/v4/constitucion#moneda">Ver los que hay abiertos</a></li>
            </ul>
          </section>
        </div>
      </main>
      <Pie />
    </>
  )
}

function Fundador({ a, que, grande }) {
  const hueco = useRef(null)
  useEffect(() => {
    const cv = grabado(a, { w: grande ? 260 : 190, h: grande ? 325 : 238, tinta: '#2a1a10', paso: grande ? 3.6 : 3.2 })
    cv.setAttribute('aria-hidden', 'true'); hueco.current.replaceChildren(cv)
  }, [a, grande])
  return (
    <li className={grande ? css.grande : ''}>
      <div className={css.ovalo}><div ref={hueco} /></div>
      <p className={css.rubrica} aria-hidden="true"><Firma a={a} talla={grande ? 40 : 34} /></p>
      <p><b>@{a}</b>{que}</p>
    </li>
  )
}
