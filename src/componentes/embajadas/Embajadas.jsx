'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { FUERA, ruta } from '../../lib/comun/embajadas.js'
import { Retrato } from '../comun/Retrato.jsx'
import { refresca, useYo } from '../comun/sesion.js'
import { Titular } from '../diseno/Titular.jsx'
import { Placa } from './Placa.jsx'
import css from './embajadas.module.css'

export const personas = n => n === 1 ? 'una persona' : `${n} personas`

// Todas las embajadas abiertas, por su número: la placa de cada una y quién está al frente. Al final, el hueco de la siguiente. l: lo que da embajadas()
export function Embajadas({ l }) {
  const g = useYo(); useEffect(() => { refresca() }, [])
  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular>Embajadas</Titular>
      <p className={css.entrada}>{l.length ? 'Las que ha abierto la gente que vive fuera de España.' : 'Todavía no hay ninguna abierta.'} La de cada país la abre la primera persona que dice que vive allí.</p>
      <ul className={css.placas}>
        {l.map(x => <li key={x.e}><Link href={ruta(x.e)}>
          <Placa e={x.e} n={x.n} t={x.t} />
          <span className={css.puerta}>{x.frente ? <>
            <Retrato de={x.frente} width="48" height="60" loading="lazy" />
            <span><b>@{x.frente.a}</b>Embajador/a. {x.gente.length === 1 ? 'Vive' : 'Viven'} allí {personas(x.gente.length)}</span>
          </> : <span><b>Vacante</b>Ahora no vive allí nadie</span>}</span>
        </Link></li>)}
        <li className={css.siguiente}>
          <h2>{l.length ? 'La siguiente' : 'La primera'}</h2>
          <p>{g?.p === FUERA && g.e ? 'Si te mudas de país, dilo en tu pasaporte.' : 'Si vives fuera de España, di en qué país. Si no está abierta, la abres tú.'}</p>
          {g === null ? <a className="boton" href="/api/x">Entrar con X</a> : g && (g.p === FUERA && g.e ? <Link className="boton" href={ruta(g.e)}>Ver la tuya</Link> : <Link className="boton" href="/perfil#sitio">Decir en qué país vives</Link>)}
        </li>
      </ul>
      <p className={css.vuelve}><Link href={`/mapa?p=${FUERA}`}>Ver a la gente de fuera en el mapa</Link></p>
    </main>
  )
}
