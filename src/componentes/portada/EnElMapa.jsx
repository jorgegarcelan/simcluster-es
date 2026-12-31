import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { GEO } from '../../lib/comun/geo.js'
import { mismaArroba } from '../comun/sesion.js'
import { useVisto } from '../diseno/useVisto.js'
import { Lienzo, Rotulos, Tierra } from '../mapa/Territorio.jsx'
import css from './portada.module.css'

// El mapa de la portada, sin las fotos. Tu provincia va en amarillo. Quién vive en cada provincia está en /mapa, y al pulsar una se va a ella. yo: tu arroba
export function EnElMapa({ yo }) {
  const [gente, ponGente] = useState(null), [falla, ponFalla] = useState(false), ref = useVisto('30%'), { push } = useRouter()
  useEffect(() => { fetch('/api/mapa', { signal: AbortSignal.timeout(15000) }).then(async r => { if (!r.ok) throw r.status; ponGente((await r.json()).gente) }).catch(() => ponFalla(true)) }, [])
  const por = useMemo(() => Map.groupBy((gente ?? []).filter(g => GEO[g.p]), g => g.p), [gente]), viven = [...por.values()].reduce((s, l) => s + l.length, 0)
  const cuando = useMemo(() => { const m = new Map(gente?.map((g, i) => [g.a, i / gente.length])); return g => m.get(g.a) }, [gente])
  const soyYo = g => mismaArroba(g.a, yo)
  return (
    <section className={`noche alVer ${css.mapa}`} ref={ref}>
      <div>
        <h2>Dónde vive la gente</h2>
        <p>{falla ? 'No se ha podido cargar quién vive en cada provincia.' : !gente ? '' : !viven ? 'Están las 52 provincias por repoblar.' : `${viven === 1 ? 'Vive una persona' : `Viven ${viven} personas`} en ${por.size === 1 ? 'una provincia' : `${por.size} provincias`}. ${por.size < 52 ? `${por.size === 51 ? 'Queda una' : `Quedan ${52 - por.size}`} por repoblar.` : ''}`}</p>
        <Link className="boton hueco" href="/mapa">Ver quién vive en cada una</Link>
      </div>
      <Lienzo className={css.marco} aria-label={`Mapa de las 52 provincias.${viven ? ` Hay gente en ${por.size}` : ''}`} onClick={e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) push(`/mapa?p=${p}`) }}>
        <Tierra por={por} soyYo={soyYo} cuando={cuando} />
        <Rotulos por={por} soyYo={soyYo} />
      </Lienzo>
    </section>
  )
}
