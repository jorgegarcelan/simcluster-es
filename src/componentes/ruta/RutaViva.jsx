'use client'
// Lo de la hoja de ruta que cambia solo: cuánta gente hay y qué se ha propuesto para cada etapa
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { concurso, CONCURSOS, cuandoSeVota, primera } from '../../lib/comun/concursos.js'
import { firmas, trae, votos } from '../comun/participa.js'
import { RAROS } from '../mapa/provinciasDelMapa.js'
import { refresca, useYo } from '../comun/sesion.js'
import { Casillas } from '../panel/piezas.jsx'
import css from './ruta.module.css'

export function Empadronados() {
  const [gente, ponGente] = useState(null), [falla, ponFalla] = useState(false), yo = useYo()
  useEffect(() => { refresca(); fetch('/api/mapa', { signal: AbortSignal.timeout(15000) }).then(async r => { if (!r.ok) throw r.status; ponGente((await r.json()).gente) }).catch(() => ponFalla(true)) }, [])
  const llenas = new Set(gente?.map(g => g.p).filter(p => p && !RAROS.includes(p))).size

  return <>
    {!falla && <div className={css.cifras}>
      <dl>
        <div><dt>Personas con DNIA</dt><dd>{gente?.length ?? '…'}</dd></div>
        <div><dt>Provincias con gente</dt><dd>{gente ? `${llenas} de 52` : '…'}</dd></div>
      </dl>
      <Casillas llenas={llenas} total={52} />
    </div>}
    <p role="status">{falla && 'No se ha podido cargar cuánta gente hay. Recarga la página.'}</p>
    <p className={css.acciones}>
      {yo === null && <Link className="boton" href="/">Saca tu DNIA</Link>}
      <Link href="/mapa">{gente && llenas < 52 ? 'Ver las que faltan en el mapa' : 'Ver el mapa'}</Link>
    </p>
  </>
}

export function DeConcursos() {
  const [l, ponL] = useState(null)
  useEffect(() => { trae('concursos').then(r => ponL(r.concursos), () => {}) }, [])
  return <ul className={css.concursos}>{CONCURSOS.map(c => {
    const de = l?.find(x => x.id === c.id), x = concurso(c.id, l), va = primera(x, de?.candidaturas), como = va && `${de.abierto ? 'Va ganando' : 'Ha ganado'} «${va.texto}»${va.votos ? `, con ${votos(va.votos)}` : ''}.`
    return <li key={c.id}><Link href={`/concursos/${c.id}`}>{c.titulo}</Link>{de && <span>{x.espera ? `${cuandoSeVota(x)} ${como ?? ''}` : como ?? (de.abierto ? 'Está abierto. Aún no hay votos.' : 'Cerrado, sin votos.')}</span>}</li>
  })}</ul>
}

export function DeLaGente({ etapa }) {
  const [l, ponL] = useState(null)
  useEffect(() => { trae('ideas').then(r => ponL(r.ideas.filter(i => i.etapa === etapa)), () => {}) }, [etapa])
  const mejor = l?.filter(i => i.firmas).toSorted((a, b) => b.firmas - a.firmas)[0]

  return (
    <div className={css.gente}>
      {mejor && <figure>
        <blockquote className="libro">«{mejor.texto}»</blockquote>
        <figcaption>La idea más firmada, de @{mejor.a}. Lleva {firmas(mejor.firmas)}.</figcaption>
      </figure>}
      <p className={css.acciones}>{l && <Link href={`/ideas?etapa=${etapa}`}>{!l.length ? 'Dar la primera idea' : l.length === 1 ? 'Ver la idea que hay' : `Ver las ${l.length} ideas`}</Link>}</p>
    </div>
  )
}
