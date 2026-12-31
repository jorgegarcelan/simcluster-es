'use client'
import Link from 'next/link'
import { usePathname, useSelectedLayoutSegment } from 'next/navigation'
import { Rotulo } from '../diseno/Rotulo.jsx'
import { SECCIONES } from './Barra.jsx'
import css from './pie.module.css'

const REPO = 'https://github.com/jorgegarcelan/simcluster-es'
// Todas las páginas, por secciones. La que tiene una sola, que es el panel, va con las del Estado
const SUELTAS = SECCIONES.filter(([, , l]) => l.length === 1).flatMap(([, , l]) => l)
const INDICE = [...SECCIONES.filter(([, , l]) => l.length > 1).map(([nombre, , l]) => [nombre, nombre === 'Estado' ? [...SUELTAS, ...l] : l]), ['Código abierto', [[REPO, 'Repositorio'], [`${REPO}/blob/main/CONTRIBUTING.md`, 'Cómo contribuir'], [`${REPO}/issues`, 'Avisos']]]]
// Abajo del todo, las dos líneas que lee la máquina, como en el DNIA. Van con ángulos de sobra: el CSS corta por donde acaba el ancho
const linea = s => s.toUpperCase().replace(/\W/g, '<').padEnd(240, '<')
// Donde no se dice la página: la portada, los pasaportes y lo que no existe. Ahí el servidor y el navegador no ven la misma dirección, y React da error si el texto cambia.
// A /administracion sin permiso le toca lo mismo, para que no se distinga de lo que no existe
const CALLADAS = [null, 'u', 'administracion', '/_not-found']
// La palabra va de lado a lado, con los márgenes de la página
const caja = (w, h) => { const lado = Math.min(40, Math.max(16, w * .024)); return { x: lado, base: h * .84, ancho: w - 2 * lado } }

export function Pie() {
  const ruta = usePathname(), pagina = CALLADAS.includes(useSelectedLayoutSegment()) ? 'republica del simcluster' : ruta.slice(1).replace(/^postales\/.+/, 'postales') // lo que sigue es la llave de la postal
  return (
    <footer className={`noche ${css.pie}`}>
      <div className={css.arriba}>
        <div className={css.casa}>
          <img src="/bandera.svg" width="60" height="40" alt="" />
          <p className={css.nombre}>República <span>del Simcluster</span></p>
          <p>Un país ficticio hecho por la gente de tech e IA de España en X.</p>
        </div>
        <nav className={css.indice} aria-label="Todas las páginas">{INDICE.map(([nombre, l]) => <div key={nombre}><h2>{nombre}</h2><ul>{l.map(([r, n]) => <li key={r}>{r[0] === '/' ? <Link href={r} prefetch={false} aria-current={ruta === r ? 'page' : undefined}>{n}</Link> : <a href={r}>{n}</a>}</li>)}</ul></div>)}</nav>
      </div>
      <div className={css.letra}>
        <p>Esto es una broma de <a href="https://x.com/jgarcelan">@jgarcelan</a>. No tiene que ver con el Gobierno de España y el DNIA no sirve para identificarse: sale del <a href="https://x.com/alvarombt/status/2135344853630259272">DNI open source de @alvarombt</a>. En el mapa sale toda la lista. Si estás y no quieres, quítate desde <Link href="/perfil">tu perfil</Link> o díselo a <a href="https://x.com/jgarcelan">@jgarcelan</a>.</p>
        <p>Las fotos de perfil son de X. Las de quien aún no ha entrado las sirve <a href="https://unavatar.io">Unavatar</a>. Límites provinciales del Instituto Geográfico Nacional, CC BY 4.0. Los de Ceuta y Melilla, elaboración propia con datos del <a href="https://www.ine.es">INE</a>.</p>
      </div>
      <Rotulo dice="SIMCLUSTER" caja={caja} paso={3} className={css.rotulo} />
      <div className={css.maquina} aria-hidden="true">{[linea(`IDSCES ${pagina}`), linea('SIMCLUSTER ES PLUS ULTRATHINK')].map(l => <p key={l}>{l}</p>)}</div>
    </footer>
  )
}
