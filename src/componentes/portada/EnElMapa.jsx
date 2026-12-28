import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { GEO } from '../../lib/comun/geo.js'
import { mismaArroba } from '../comun/sesion.js'
import { useVisto } from '../diseno/useVisto.js'
import { VISTA } from '../mapa/provinciasDelMapa.js'
import { Mesa, Montones, Rotulos } from '../mapa/Territorio.jsx'
import css from './portada.module.css'

// El mapa de la portada: solo los montones, y encima tu hoja, en amarillo. Quién vive en cada provincia está en /mapa, y al pulsar una se va a ella. yo: tu arroba
export function EnElMapa({ yo }) {
  const [gente, ponGente] = useState(null), [falla, ponFalla] = useState(false), ref = useVisto('30%'), marco = useRef(null), { push } = useRouter()
  useEffect(() => { const m = marco.current; m.scrollLeft = (m.scrollWidth - m.clientWidth) * .52 }, []) // en el móvil es más ancho que la pantalla y empieza en Madrid
  useEffect(() => { fetch('/api/mapa', { signal: AbortSignal.timeout(15000) }).then(async r => { if (!r.ok) throw r.status; ponGente((await r.json()).gente) }).catch(() => ponFalla(true)) }, [])
  const por = useMemo(() => Map.groupBy((gente ?? []).filter(g => GEO[g.p]), g => g.p), [gente]), viven = [...por.values()].reduce((s, l) => s + l.length, 0)
  const cuando = useMemo(() => { const m = new Map(gente?.map((g, i) => [g.a, i / gente.length])); return g => m.get(g.a) }, [gente])
  return (
    <section className={`mesa alVer ${css.mapa}`} ref={ref}>
      <div>
        <h2>Una hoja por persona</h2>
        <p>{falla ? 'No se ha podido cargar quién vive en cada provincia.' : !gente ? '' : !viven ? 'Están las 52 provincias por repoblar.' : `${viven === 1 ? 'Vive una persona' : `Viven ${viven} personas`} en ${por.size === 1 ? 'una provincia' : `${por.size} provincias`}. ${por.size < 52 ? `${por.size === 51 ? 'Queda una' : `Quedan ${52 - por.size}`} por repoblar.` : ''}`}</p>
        <Link className="boton hueco" href="/mapa">Ver quién vive en cada una</Link>
      </div>
      <div className={css.marco} ref={marco} tabIndex={0} role="group" aria-label="Mapa">
        <svg viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.w} ${VISTA.h}`} role="img" aria-label={`Mapa de las 52 provincias.${viven ? ` Hay gente en ${por.size}` : ''}`} onClick={e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) push(`/mapa?p=${p}`) }}>
          <Mesa por={por} />
          <Montones por={por} soyYo={g => mismaArroba(g.a, yo)} cuando={cuando} />
          <Rotulos por={por} />
        </svg>
      </div>
    </section>
  )
}
