'use client'
import { usePathname } from 'next/navigation'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { notificaciones, PARA_NADIE } from '../../lib/comun/notificaciones.js'
import { recoge, useBuzon } from './buzon.js'
import css from './notificaciones.module.css'
import { apunta, entra, memoria, useCalla } from './notificaciones.js'
import { quieto, useYo } from './sesion.js'
import { Va } from './Va.jsx'

const carga = () => import('./DibujoDeNotificacion.jsx'), Dibujo = lazy(carga)
// Donde no saltan: en la ceremonia, en la portada, que ya pide lo que falta, en la administración y en tu página, donde está el buzón. A quien no ha entrado, tampoco donde ya se cuenta qué es esto
const CALLA = /^\/($|jura|perfil|administracion)/, CALLA_A_NADIE = /^\/($|jura|que-es|panel|perfil|u\/|administracion)/
const visto = v => { try { if (v) localStorage.llamada = v; return localStorage.llamada } catch { /* saldrá otra vez */ } }
const pagina = a => a.startsWith('/') && !a.startsWith('/api/') ? a.split(/[?#]/)[0] : null

// Las notificaciones: una nota que sale de tu foto, arriba a la derecha, y detrás las que quedan. Al bajar por la página se recogen en una pestaña, y no se van solas: se cierran, o se hace lo que dicen
export function Notificaciones() {
  const ruta = usePathname(), g = useYo(), { cartas, leidas, r } = useBuzon(), calla = useCalla()
  const [nota, ponNota] = useState(null), [fuera, ponFuera] = useState(false), [plegada, ponPlegada] = useState(false), [deja, ponDeja] = useState([]), a = g?.a // deja: las páginas donde no sale la siguiente, porque se acaba de llegar por una
  useEffect(() => ponNota(null), [a, g === null])
  // Al entrar, al cambiar de página y al volver a la pestaña
  useEffect(() => {
    if (!g) return
    const mira = () => { if (!document.hidden) { entra(g); recoge(g) } }; mira(); document.addEventListener('visibilitychange', mira); return () => document.removeEventListener('visibilitychange', mira)
  }, [a, g?.j, ruta])

  const donde = g ? CALLA : CALLA_A_NADIE, puede = g !== undefined && !calla && !donde.test(ruta) && !deja.includes(ruta)
  // Cuando se enseña una, lo que queda se vuelve a mirar sin ella
  const quedan = useMemo(() => g === null ? nota || visto() === 'nadie' ? [] : [PARA_NADIE] : g && r && cartas && memoria()?.i ? notificaciones({ g, r, cartas, leidas, m: memoria(), ruta }).filter(x => x.id !== nota?.id) : [], [g, r, cartas, leidas, ruta, nota, calla])
  useEffect(() => {
    if (nota || fuera || !puede || !quedan.length) return
    // Sale cuando su dibujo ya ha llegado. Si no llega, no sale
    let vale = true; const t = setTimeout(() => carga().then(() => { if (!vale) return; const [x] = quedan; if (x.marca) apunta(x); ponPlegada(false); ponNota(x) }, () => {}), 700); return () => { vale = false; clearTimeout(t) }
  }, [nota, fuera, puede, quedan])
  // Si ya se ha hecho lo que pedía, o se han abierto sus cartas, no hace falta
  const sobra = nota && (pagina(nota.haz?.[1] ?? '') === ruta || nota.id.startsWith('carta:') && nota.marca.every(([id, v]) => leidas[id] === v))
  useEffect(() => { if (sobra) { ponDeja([ruta]); ponNota(null) } }, [sobra])
  useEffect(() => {
    if (!nota || plegada) return
    const desde = scrollY, baja = () => { if (Math.abs(scrollY - desde) > 240) ponPlegada(true) }; addEventListener('scroll', baja, { passive: true }); return () => removeEventListener('scroll', baja)
  }, [nota, plegada, ruta])

  const quita = () => { if (g === null) visto('nadie'); ponFuera(true); setTimeout(() => { ponNota(null); ponFuera(false) }, quieto() ? 0 : 200) }
  const va = a => { if (g === null) visto('nadie'); ponDeja([ruta, pagina(a) ?? ruta]); ponNota(null) }
  const sale = nota && puede, cuantas = quedan.length + 1
  return <>
    <p className="oculto" role="status">{sale && !plegada && `Notificación. ${nota.de}: ${nota.titulo}`}</p>
    {sale && <aside className={css.sitio} aria-label="Notificaciones">{plegada
      ? <button className={css.pestana} type="button" onClick={() => ponPlegada(false)} aria-expanded="false">{cuantas === 1 ? '1 aviso' : `${cuantas} avisos`}</button>
      : <article className={css.nota} key={nota.id} data-fuera={fuera || undefined} data-detras={Math.min(quedan.length, 2) || undefined} aria-labelledby="notificacion" onKeyDown={e => { if (e.key === 'Escape') quita() }}>
        <header><img src="/bandera.svg" width="60" height="40" alt="" /><p>{nota.de}</p><button className={css.quita} type="button" onClick={quita} aria-label="Cerrar la notificación"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" /></svg></button></header>
        <div className={css.dibujo} aria-hidden="true"><Suspense><Dibujo x={nota} r={r} yo={a} /></Suspense></div>
        <div className={css.dice}>
          <h2 id="notificacion">{nota.titulo}</h2>
          {nota.cita && <blockquote className="libro">«{nota.cita}»</blockquote>}
          {nota.dice && <p>{nota.dice}</p>}
        </div>
        {nota.filas && <ul>{nota.filas.map(([que, a]) => <li key={que}><Va a={a} onClick={() => va(a)}>{que}</Va></li>)}</ul>}
        {nota.haz && <Va a={nota.haz[1]} className="boton" onClick={() => va(nota.haz[1])}>{nota.haz[0]}</Va>}
      </article>}</aside>}
  </>
}
