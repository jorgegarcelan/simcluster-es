'use client'
// Lo de la hoja de ruta que cambia solo: cuánta gente hay y qué se ha propuesto para cada etapa
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { firmas, traeIdeas } from './ideas.js'
import { RAROS } from './provinciasDelMapa.js'
import { refresca, useYo } from './sesion.js'
import css from './ruta.module.css'

export function Empadronados() {
  const [gente, ponGente] = useState(null), yo = useYo()
  useEffect(() => { refresca(); fetch('/api/mapa', { signal: AbortSignal.timeout(15000) }).then(async r => r.ok && ponGente((await r.json()).gente)).catch(() => {}) }, [])
  const llenas = new Set(gente?.map(g => g.p).filter(p => p && !RAROS.includes(p))).size

  return <>
    <dl className={css.cifras}>
      <div><dt>Personas con DNIA</dt><dd>{gente?.length ?? '…'}</dd></div>
      <div><dt>Provincias con gente</dt><dd>{gente ? `${llenas} de 52` : '…'}</dd></div>
    </dl>
    <p className={css.acciones}>
      {yo === null && <Link className="boton" href="/">Saca tu DNIA</Link>}
      <Link href="/mapa">{gente && llenas < 52 ? 'Ver las que faltan en el mapa' : 'Ver el mapa'}</Link>
    </p>
  </>
}

// Las siete etapas piden lo mismo, así que se pide una vez
let pedidas
export function DeLaGente({ etapa }) {
  const [l, ponL] = useState(null)
  useEffect(() => { let vale = true; pedidas ??= traeIdeas().finally(() => setTimeout(() => { pedidas = null }, 5000)); pedidas.then(r => { if (vale) ponL(r.ideas.filter(i => i.etapa === etapa)) }, () => {}); return () => { vale = false } }, [etapa])
  const mejor = l?.filter(i => i.firmas).toSorted((a, b) => b.firmas - a.firmas)[0]

  return <>
    {mejor && <figure className={css.idea}>
      <blockquote>{mejor.texto}</blockquote>
      <figcaption>La idea más firmada, de @{mejor.a}. Lleva {firmas(mejor.firmas)}.</figcaption>
    </figure>}
    <p className={css.acciones}><Link href={`/ideas?etapa=${etapa}`}>{!l?.length ? 'Dar una idea para esta etapa' : l.length === 1 ? 'Ver la idea que hay o dar otra' : `Ver las ${l.length} ideas o dar otra`}</Link></p>
  </>
}
