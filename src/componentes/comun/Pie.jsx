'use client'
import Link from 'next/link'
import { usePathname, useSelectedLayoutSegment } from 'next/navigation'
import css from './pie.module.css'

// Abajo, en todas las páginas: las dos líneas que lee la máquina, como en el DNIA, y la letra pequeña
// Va con ángulos de sobra: el CSS corta por donde acaba el ancho
const linea = s => s.toUpperCase().replace(/\W/g, '<').padEnd(240, '<')
// Donde no se dice la página: la portada, los pasaportes y lo que no existe. Ahí el servidor y el navegador no ven la misma dirección, y React da error si el texto cambia.
// A /administracion sin permiso le toca lo mismo, para que no se distinga de lo que no existe
const CALLADAS = [null, 'u', 'administracion', '/_not-found']
export function Pie() {
  const ruta = usePathname(), pagina = CALLADAS.includes(useSelectedLayoutSegment()) ? 'republica del simcluster' : ruta.slice(1)
  return (
    <footer className={`noche ${css.pie}`}>
      <div className={css.maquina} aria-hidden="true">{[linea(`IDSCES ${pagina}`), linea('SIMCLUSTER ES PLUS ULTRATHINK')].map(l => <p key={l}>{l}</p>)}</div>
      <div className={css.letra}>
        <p>Esto es una broma de <a href="https://x.com/jgarcelan">@jgarcelan</a>. No tiene que ver con el Gobierno de España y el DNIA no sirve para identificarse: sale del <a href="https://x.com/alvarombt/status/2135344853630259272">DNI open source de @alvarombt</a>. En el mapa sale toda la lista. Si estás y no quieres, quítate desde <Link href="/perfil">tu perfil</Link> o díselo a <a href="https://x.com/jgarcelan">@jgarcelan</a>.</p>
        <p>Las fotos de perfil son de X. Las de quien aún no ha entrado las sirve <a href="https://unavatar.io">Unavatar</a>. Límites provinciales del Instituto Geográfico Nacional, CC BY 4.0.</p>
      </div>
    </footer>
  )
}
