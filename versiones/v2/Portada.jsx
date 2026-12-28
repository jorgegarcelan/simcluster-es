'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Dnia } from '../../componentes/espera/Dnia.jsx'
import { Retrato } from '../../componentes/espera/Retrato.jsx'
import { useLista } from '../../componentes/espera/useLista.jsx'
import { Dentro, Ficha, Fuera, Teaser, useDescarga } from '../piezas.jsx'
import { Pie } from './Barra.jsx'
import css from './portada.module.css'

export function Portada() {
  const lista = useLista(null), [lienzo, baja] = useDescarga(lista)
  return (
    <>
      <main className={css.portada}>
        <div className={css.primera}>
          {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={baja} css={css} /> : <Fuera lista={lista} css={css} />}
          <div className={css.dnia}><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div>
        </div>
        {lista.r && <Ficha lista={lista} css={css} />}
        <Nombramientos />
        <Teaser css={css} />
      </main>
      <Pie />
    </>
  )
}

// Los últimos cargos que se han dado. Son los mismos datos que salen en el mapa
function Nombramientos() {
  const [gente, ponGente] = useState(null)
  useEffect(() => { fetch('/api/mapa').then(async r => r.ok && ponGente((await r.json()).gente.filter(g => g.k).slice(-12).reverse())).catch(() => {}) }, [])
  if (!gente?.length) return
  return (
    <section className={css.nombra}>
      <div><h2>Últimos nombramientos</h2><Link href="/mapa">Mira quién vive en cada provincia</Link></div>
      <ul>{gente.map(g => <li key={g.a}><Link href={g.ver} prefetch={false}><Retrato de={g} width="48" height="60" /><span><b>@{g.a}</b><span>{g.k}</span></span></Link></li>)}</ul>
    </section>
  )
}
