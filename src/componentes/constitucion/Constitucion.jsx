'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { useParticipa } from '../comun/participa.js'
import { mismaArroba } from '../comun/sesion.js'
import { Documento } from '../diseno/Documento.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Titular } from '../diseno/Titular.jsx'
import { useVisto } from '../diseno/useVisto.js'
import { Articulo, Hueco } from './Articulo.jsx'
import { ARTICULOS } from './articulos.jsx'
import css from './constitucion.module.css'

// Los artículos van de dos en dos, y los que están en concurso, solos
const GRUPOS = ARTICULOS.reduce((l, x) => { if (!x.concurso && Array.isArray(l.at(-1))) l.at(-1).push(x); else l.push(x.concurso ? x : [x]); return l }, [])

export function Constitucion() {
  const { g, todo, falla } = useParticipa('concursos'), abre = useVisto()
  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular pisado>Constitución</Titular>
      <Documento className={css.documento}>
        <div className={css.texto}>
          <div className={css.preambulo} ref={abre}>
            <p><span className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></span> <span className="libro">del Simcluster, a fin de formar un timeline más perfecto, establecer la justicia en los ratios, afianzar la tranquilidad en producción, proveer a la defensa común contra los hilos de diez consejos, promover el bienestar general de las GPU y asegurar los beneficios del open source para nosotros y para quien haga fork, promulgamos y establecemos esta Constitución para la República del Simcluster.</span></p>
          </div>
          {GRUPOS.map(x => Array.isArray(x) ? <div key={x[0].n} className={css.pares}>{x.map(y => <Articulo key={y.n} x={y} />)}</div> : <Hueco key={x.n} x={x} todo={todo} falla={falla} />)}
          <Firmantes g={g} />
        </div>
      </Documento>
    </main>
  )
}

// Como en la de Estados Unidos, se firma por territorios. Firma quien ha entrado con X y sale en el mapa, así que tu firma aparece al entrar y se va contigo
function Firmantes({ g }) {
  const [gente, ponGente] = useState(null), [falla, ponFalla] = useState(false), ref = useVisto()
  useEffect(() => { fetch('/api/mapa', { signal: AbortSignal.timeout(15000) }).then(async r => { if (!r.ok) throw r.status; ponGente((await r.json()).gente.filter(x => x.j)) }).catch(() => ponFalla(true)) }, [])
  const firmo = !!g?.j && g.m !== false, otras = gente?.filter(x => !mismaArroba(x.a, g?.a)) ?? [], cuantas = otras.length + firmo
  const orden = Object.entries(Object.groupBy(otras, x => x.p ?? '')).sort((x, y) => !x[0] - !y[0] || y[1].length - x[1].length); let i = 0
  return (
    <section className={css.firmantes} ref={ref} aria-label="Firmas">
      <p className={`libro ${css.fe}`}>Dada en localhost, por consentimiento unánime de quienes estaban conectados. Entra en vigor cuando pase las pruebas. En fe de lo cual la firmamos.</p>
      <div className={css.tuya}>
        <div className={css.renglon}>
          <p className={css.raya}>{firmo && <span key={g.a} className={`pluma ${css.escribe}`}><Firma a={g.a} tuya /></span>}</p>
          <div>
            {g !== undefined && !firmo && (g?.j ? <p>Para firmarla tienes que <Link href="/">salir en el mapa</Link>.</p> : <a className="boton" href="/api/x">Entrar con X para firmar</a>)}
            {firmo && <p>La firmaste al entrar con X.</p>}
            <p role="status">{falla ? 'No se han podido cargar las firmas. Recarga la página.' : gente && (cuantas === 1 ? 'La ha firmado una persona.' : cuantas ? `La han firmado ${cuantas} personas.` : 'Todavía no la ha firmado nadie.')}</p>
          </div>
        </div>
        <Lacre className={`${css.lacre} ${firmo ? css.cae : ''}`} />
      </div>
      <dl>{orden.map(([p, l]) => <div key={p}><dt className="libro">{PROVINCIAS[p]?.[1] ?? 'Sin provincia'}</dt><dd>{l.map(x => <span key={x.a} className="pluma" style={{ '--tarda': '.7s', '--espera': `${Math.min(i++ * .07, 3).toFixed(2)}s` }}><Firma a={x.a} /></span>)}</dd></div>)}</dl>
      <p className={css.redacta}>La han hecho posible los <Link href="/fundadores">fundadores de la República</Link>.</p>
    </section>
  )
}
