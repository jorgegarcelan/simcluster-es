'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { useYo } from '../../componentes/espera/sesion.js'
import { Articulo, ARTICULOS } from './Articulo.jsx'
import { Pie } from './Barra.jsx'
import { Firma, Lacre } from './Papel.jsx'
import css from './constitucion.module.css'

export function Constitucion() {
  return (
    <>
      <main>
        <div className="titular"><h1>Constitución</h1></div>
        <div className="pliego">
          <div className={css.preambulo}>
            <p><span className="gotica">Nosotros, la&nbsp;gente</span> <span className="caslon">del Simcluster, a fin de formar un timeline más perfecto, establecer la justicia en los ratios, afianzar la tranquilidad en producción, proveer a la defensa común contra los hilos de diez consejos, promover el bienestar general de las GPU y asegurar los beneficios del open source para nosotros y para quien haga fork, promulgamos y establecemos esta Constitución para la República del Simcluster.</span></p>
          </div>
          <div className={css.articulado}>{ARTICULOS.map(a => <Articulo key={a.n} cual={a.n} titulo="h2" />)}</div>
          <Firmantes />
        </div>
      </main>
      <Pie />
    </>
  )
}

// Como en la de Estados Unidos, se firma por territorios. En la maqueta firma la gente inventada del mapa, y tu firma no se guarda
function Firmantes() {
  const g = useYo(), [gente, ponGente] = useState([]), [firmada, firma] = useState(false)
  useEffect(() => { fetch('/api/mapa').then(async r => r.ok && ponGente((await r.json()).gente)).catch(() => {}) }, [])
  const todas = [...gente.filter(x => x.a !== g?.a), ...(firmada ? [g] : [])], sitios = Object.groupBy(todas, x => x.p ?? '')
  const orden = Object.entries(sitios).sort((x, y) => !x[0] - !y[0] || y[1].length - x[1].length)
  return (
    <section className={css.firmantes}>
      <div className={css.fe}>
        <Lacre className={css.lacre} />
        <div>
          <p className="caslon">Dada en localhost, por consentimiento unánime de quienes estaban conectados. Entra en vigor en 2027, si pasa las pruebas. En fe de lo cual la firmamos.</p>
          {g ? <button className={firmada ? 'enlace' : 'boton'} type="button" onClick={() => firma(!firmada)}>{firmada ? 'Quitar mi firma' : 'Firmar la Constitución'}</button> : g === null && <a className="boton" href="/api/x">Entrar con X para firmar</a>}
        </div>
      </div>
      <dl>{orden.map(([p, l]) => <div key={p}><dt className="caslon">{PROVINCIAS[p]?.[1] ?? 'Sin provincia'}</dt><dd>{l.map(x => <Firma key={x.a} a={x.a} tuya={firmada && x.a === g?.a} />)}</dd></div>)}</dl>
      <p className={css.redacta}>La han hecho posible los <Link href="/v4/fundadores">fundadores de la República</Link>.</p>
    </section>
  )
}
