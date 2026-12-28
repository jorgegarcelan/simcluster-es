'use client'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { trae } from '../comun/participa.js'
import { refresca } from '../comun/sesion.js'
import { Sello } from '../diseno/Sello.jsx'
import { Titular } from '../diseno/Titular.jsx'
import { useVisto } from '../diseno/useVisto.js'
import css from './fundadores.module.css'

const REPO = 'https://github.com/jorgegarcelan/simcluster-es', GRANDES = 3
// Los huecos del álbum son las tres maneras de entrar
const HUECOS = [
  ['Con código', 'Manda un cambio al repositorio y que se apruebe.', `${REPO}/blob/main/CONTRIBUTING.md`, 'Guía para contribuir'],
  ['Con un nombre', 'Propón uno mejor para una provincia y que se quede.', `${REPO}/issues/new?template=provincia.yml`, 'Rebautizar una provincia'],
  ['Con un artículo', 'Gana un concurso y lo tuyo entra en la Constitución.', '/concursos', 'Ver los que hay abiertos'],
]
const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' }), ano = new Intl.DateTimeFormat('es', { year: 'numeric', timeZone: 'Europe/Madrid' })
const fecha = t => [dia.format(new Date(t)), ano.format(new Date(t))]

// Un álbum de sellos, en el orden en que llegaron. Los tres primeros van en grande y con matasellos
export function Fundadores() {
  const [l, ponL] = useState(null), [falla, ponFalla] = useState(false)
  const pide = useCallback(() => { ponFalla(false); trae('fundadores').then(r => ponL(r.fundadores), () => ponFalla(true)) }, [])
  useEffect(() => { refresca(); pide() }, [pide])
  const grandes = l?.slice(0, GRANDES) ?? [], resto = l?.slice(GRANDES) ?? []
  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>Fundadores de la República</Titular>
      <p role="status" className={css.estado}>{falla ? 'No se ha podido cargar quiénes son.' : !l && 'Cargando los sellos…'}</p>
      {falla && <p className={css.otra}><button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
      <div className={l && grandes.length < GRANDES ? css.pocos : ''} style={{ '--hay': grandes.length }}>
        {grandes.length > 0 && <Tira l={grandes} />}
        {resto.length > 0 && <ul className={css.album}>{resto.map((x, i) => <li key={x.url}><Sello a={x.a} n={i + GRANDES + 1} foto={x.foto ?? fotoDe(x)} /><Quien x={x} /></li>)}</ul>}
        <section className={css.libres} aria-labelledby="libres">
          <h2 id="libres">Quedan huecos en el álbum</h2>
          <ul>{HUECOS.map(([t, que, ruta, texto], i) => <li key={t}><div>{l && <b aria-hidden="true">{l.length + 1 + i}</b>}<p><strong>{t}</strong>{que}</p>{ruta[0] === '/' ? <Link href={ruta}>{texto}</Link> : <a href={ruta}>{texto}</a>}</div></li>)}</ul>
        </section>
      </div>
    </main>
  )
}

// Se monta cuando ya se sabe quiénes son, para que los matasellos caigan a la vista
function Tira({ l }) {
  const ref = useVisto()
  return <ul className={css.tira} ref={ref}>{l.map((x, i) => <li key={x.url} style={{ '--golpe': `${(.35 + i * .28).toFixed(2)}s` }}><Sello a={x.a} n={i + 1} foto={x.foto ?? fotoDe(x)} grande fecha={fecha(x.t)} /><Quien x={x} /></li>)}</ul>
}

const fotoDe = x => x.url?.startsWith('/u/') ? x.url.replace(/\?.*/, '/foto') : undefined // quien entra por un concurso no está en GitHub: su foto es la del DNIA
const Quien = ({ x }) => <p>{x.url ? <a href={x.url}>@{x.a}</a> : <b>@{x.a}</b>}{x.hizo}{x.mas > 0 && `, y ${x.mas === 1 ? 'una cosa' : `${x.mas} cosas`} más`}</p>
