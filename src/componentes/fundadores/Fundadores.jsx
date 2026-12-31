'use client'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { trae } from '../comun/participa.js'
import { refresca } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Sello } from '../diseno/Sello.jsx'
import css from './fundadores.module.css'

const REPO = 'https://github.com/jorgegarcelan/simcluster-es'
// Los huecos del álbum son las tres maneras de entrar
const HUECOS = [
  ['Con código', 'Manda un cambio al repositorio y que se apruebe.', `${REPO}/blob/main/CONTRIBUTING.md`, 'Guía para contribuir'],
  ['Con un nombre', 'Propón uno mejor para una provincia y que se quede.', `${REPO}/issues/new?template=provincia.yml`, 'Rebautizar una provincia'],
  ['Con un artículo', 'Gana un concurso y lo tuyo entra en la Constitución.', '/concursos', 'Ver los que hay abiertos'],
]
const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' })

// Un álbum de sellos, en el orden en que llegaron, y después los huecos que quedan
export function Fundadores() {
  const [l, ponL] = useState(null), [falla, ponFalla] = useState(false)
  const pide = useCallback(() => { ponFalla(false); trae('fundadores').then(r => ponL(r.fundadores), () => ponFalla(true)) }, [])
  useEffect(() => { refresca(); pide() }, [pide])
  return (
    <main className={`mesa ${css.pagina}`}>
      <Cabecera de="nosotros" titulo="Fundadores de la República" dice="Quien hace algo para el país se queda en su álbum de sellos" />
      <p role="status" className={css.estado}>{falla ? 'No se ha podido cargar quiénes son.' : !l && 'Cargando los sellos…'}</p>
      {falla && <p className={css.otra}><button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
      <div className={`hoja ${css.album}`}>
        {l?.length > 0 && <ul className={css.sellos}>{l.map((x, i) => (
          <li key={x.url ?? x.a} style={{ '--turno': Math.min(i, 12) }}><Sello a={x.a} n={i + 1} foto={x.foto ?? fotoDe(x)} /><div>
            {x.url ? <a href={x.url}>@{x.a}</a> : <b>@{x.a}</b>}
            <p>{x.hizo}{x.mas > 0 && `, y ${x.mas === 1 ? 'una cosa' : `${x.mas} cosas`} más`}</p>
            <time dateTime={x.t}>{dia.format(new Date(x.t))}</time>
          </div></li>
        ))}</ul>}
        <section aria-labelledby="libres">
          <h2 id="libres">Quedan huecos en el álbum</h2>
          <ul className={css.huecos}>{HUECOS.map(([t, que, ruta, texto], i) => <li key={t}><span className={css.hueco} aria-hidden="true">{l && l.length + 1 + i}</span><div>
            <b>{t}</b>
            <p>{que}</p>
            {ruta[0] === '/' ? <Link href={ruta}>{texto}</Link> : <a href={ruta}>{texto}</a>}
          </div></li>)}</ul>
        </section>
      </div>
    </main>
  )
}

const fotoDe = x => x.url?.startsWith('/u/') ? x.url.replace(/\?.*/, '/foto') : undefined // quien entra por un concurso no está en GitHub: su foto es la del DNIA
