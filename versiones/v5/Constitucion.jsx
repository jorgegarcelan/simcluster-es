'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { useParticipa } from '../../componentes/espera/participa.js'
import { Firma, Lacre } from '../v4/Papel.jsx'
import { Articulo, Hueco } from './Articulo.jsx'
import { Pie } from './Barra.jsx'
import { Orla } from './Orla.jsx'
import { useVisto } from './useVisto.js'
import css from './constitucion.module.css'

export function Constitucion() {
  const { g, todo } = useParticipa('concursos'), abre = useVisto()
  return (
    <>
      <main data-fondo="verde" className={css.pagina}>
        <div className={`titular ${css.titular}`}><h1>Constitución</h1></div>
        <div className="titulo"><Orla />
          <div className={css.texto}>
            <div className={css.preambulo} ref={abre}>
              <p><span className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></span> <span className="caslon">del Simcluster, a fin de formar un timeline más perfecto, establecer la justicia en los ratios, afianzar la tranquilidad en producción, proveer a la defensa común contra los hilos de diez consejos, promover el bienestar general de las GPU y asegurar los beneficios del open source para nosotros y para quien haga fork, promulgamos y establecemos esta Constitución para la República del Simcluster.</span></p>
            </div>
            <div className={css.pares}>{['I', 'II', 'III', 'IV', 'V'].map(n => <Articulo key={n} n={n} />)}</div>
            <Hueco id="moneda" todo={todo} />
            <Hueco id="lema" todo={todo} />
            <div className={css.pares}>{['VIII', 'IX', 'X', 'XI'].map(n => <Articulo key={n} n={n} />)}</div>
            <Firmantes g={g} />
          </div>
        </div>
      </main>
      <Pie pagina="CONSTITUCION DE LA REPUBLICA" />
    </>
  )
}

// Como en la de Estados Unidos, se firma por territorios. En la maqueta firma la gente inventada del mapa, y tu firma no se guarda
function Firmantes({ g }) {
  const [gente, ponGente] = useState([]), [firmada, firma] = useState(false), ref = useVisto()
  useEffect(() => { fetch('/api/mapa').then(async r => r.ok && ponGente((await r.json()).gente)).catch(() => {}) }, [])
  const todas = gente.filter(x => x.a !== g?.a), sitios = Object.groupBy(todas, x => x.p ?? ''), cuantas = todas.length + firmada
  const orden = Object.entries(sitios).sort((x, y) => !x[0] - !y[0] || y[1].length - x[1].length); let i = 0
  return (
    <section className={css.firmantes} ref={ref}>
      <p className={`caslon ${css.fe}`}>Dada en localhost, por consentimiento unánime de quienes estaban conectados. Entra en vigor en 2027, si pasa las pruebas. En fe de lo cual la firmamos.</p>
      <div className={css.tuya}>
        <div className={css.renglon}>
          <p className={css.raya}>{firmada && <span key={g.a} className={css.escribe} style={{ '--letras': g.a.length }}><Firma a={g.a} talla={84} /></span>}</p>
          <div>
            {g ? <button className={firmada ? 'enlace' : 'boton'} type="button" onClick={() => firma(!firmada)}>{firmada ? 'Quitar mi firma' : 'Firmar la Constitución'}</button> : g === null && <a className="boton" href="/api/x">Entrar con X para firmar</a>}
            <p role="status">{gente.length > 0 && `La han firmado ${cuantas} personas.`}</p>
          </div>
        </div>
        <Lacre className={`${css.lacre} ${firmada ? css.cae : ''}`} />
      </div>
      <dl>{orden.map(([p, l]) => <div key={p}><dt className="caslon">{PROVINCIAS[p]?.[1] ?? 'Sin provincia'}</dt><dd>{l.map(x => <span key={x.a} className="pluma" style={{ '--tarda': '.7s', '--espera': `${(i++ * .07).toFixed(2)}s` }}><Firma a={x.a} talla={36} /></span>)}</dd></div>)}</dl>
      <p className={css.redacta}>La han hecho posible los <Link href="/v5/fundadores">fundadores de la República</Link>.</p>
    </section>
  )
}
