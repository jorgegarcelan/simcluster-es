'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { embajada, enLargo } from '../../lib/comun/embajadas.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba, refresca, useYo } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Documento } from '../diseno/Documento.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { buscaGente, heAbierto } from './cuenta.js'
import { personas } from './Embajadas.jsx'
import { Placa } from './Placa.jsx'
import css from './embajadas.module.css'

const Quien = ({ g }) => <Link href={g.ver} prefetch={false}>@{g.a}</Link>

// Lo que ha pasado en ella, por orden: [[cuándo, quién, qué]…]. De quien no sale en el mapa el servidor no manda nada, así que aquí solo falta. Quien la abrió casi siempre se puso al frente ese mismo día, y entonces va junto
export function historia({ t, abrio, antes }) {
  const junto = abrio && antes[0]?.a === abrio.a && enLargo(antes[0].t) === enLargo(t)
  return [[t, abrio, abrio ? junto ? 'abre la embajada y se pone al frente' : 'abre la embajada' : 'Se abre la embajada'], ...antes.slice(junto ? 1 : 0).map(g => [g.t, g, 'se pone al frente'])]
}

// La página de una embajada. e: el país. x: lo que da embajadas(), o null si aún no está abierta
export function Embajada({ e, x }) {
  const yo = useYo(), soyYo = g => mismaArroba(g?.a, yo?.a), nombre = embajada(e), vivo = yo?.e === e; useEffect(() => { refresca() }, [])
  const acciones = <div className={css.acciones}>
    {yo === null && <a className="boton" href="/api/x">Entrar con X</a>}
    {yo && !vivo && <Link className={`boton ${x?.frente ? 'hueco' : ''}`} href="/perfil#sitio">Decir que vives allí</Link>}
    <a className="boton hueco" href={buscaGente(e, !!x)} target="_blank" rel="noopener">Buscarle gente en X</a>
  </div>
  return (
    <main className={`mesa ${css.pagina}`}>
      <Cabecera de="pais" />
      <div className={css.dentro}>
        <div>
          <Placa as="h1" e={e} n={x?.n} t={x?.t} />
          {x && soyYo(x.abrio) && <p><a className="boton" href={heAbierto(e)} target="_blank" rel="noopener">Contar que la has abierto</a></p>}
          {x && <section className={`hoja ${css.vecinos}`} aria-labelledby="vecinos">
            <h2 id="vecinos">{x.gente.length ? `${x.gente.length === 1 ? 'Vive' : 'Viven'} allí ${personas(x.gente.length)}` : 'Ahora no vive allí nadie'}</h2>
            {x.gente.length > 0 && <ul>{x.gente.map(g => <li key={g.a}><Link href={g.ver} prefetch={false} className={soyYo(g) ? css.tuya : ''}>
              <Retrato de={g} width="48" height="60" loading="lazy" /><span><b>@{g.a}</b>{g.k && <span>{g.k}</span>}</span>
            </Link></li>)}</ul>}
            {acciones}
          </section>}
        </div>
        {!x ? <section className={`hoja ${css.vecinos} ${css.sola}`}>
          <h2>Nadie la ha abierto todavía</h2>
          <p>La abre la primera persona que diga que vive allí, y se queda al frente. Si eres tú, entra con X y elige «Vivo fuera de España» y tu país.</p>
          {acciones}
        </section> : <Documento className={css.libro}>
          <section aria-labelledby="frente">
            <h2 id="frente">Embajador/a</h2>
            {x.frente ? <div className={css.frente}>
              <Retrato de={x.frente} width="96" height="120" />
              <div><Quien g={x.frente} />{x.frente.k && <p>{x.frente.k}</p>}<p>Al frente desde el <time dateTime={x.frente.t}>{enLargo(x.frente.t)}</time></p></div>
              <div className={css.firma} aria-hidden="true"><Firma a={x.frente.a} tuya={soyYo(x.frente)} /></div>
            </div> : <p className={`lapiz ${css.vacante}`}>Vacante</p>}
            <p className={`libro ${css.norma}`}>{x.frente ? 'Está al frente quien lleva más tiempo viviendo allí. Si se va, le toca a la siguiente persona.' : 'Estará al frente la próxima persona que diga que vive allí.'}</p>
          </section>
          <section aria-labelledby="historia">
            <h2 id="historia">Historia</h2>
            <ol className={css.historia}>{historia(x).map(([t, g, que], i) => <li key={i}><time dateTime={t}>{enLargo(t)}</time><p className="libro">{g && <><Quien g={g} /> </>}{que}.</p></li>)}</ol>
          </section>
        </Documento>}
      </div>
      <p className={css.vuelve}><Link href="/embajadas">Todas las embajadas</Link></p>
    </main>
  )
}
