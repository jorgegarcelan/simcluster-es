'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CANARIAS, GEO } from '../../lib/comun/geo.js'
import { Caras, figura, foto } from './Caras.jsx'
import { enElMar, FALTA, FUERA, nombre, RAROS, rotulo, SITIOS, TIERRA } from './provinciasDelMapa.js'
import { mismaArroba, quieto, yo } from './sesion.js'
import css from './mapa.module.css'

const raro = p => RAROS.indexOf(p), PROVINCIAS_Y_RAROS = Object.keys(SITIOS).sort((a, b) => raro(a) - raro(b) || SITIOS[a][0].localeCompare(SITIOS[b][0], 'es'))
const largo = p => p === FUERA ? 'Fuera de España' : SITIOS[p][0]
const varias = (n, una, otras) => n === 1 ? una : otras

function resume(por) {
  const lejos = por.get(FUERA)?.length ?? 0, sin = por.get(FALTA)?.length ?? 0, ids = [...por.keys()].filter(p => !RAROS.includes(p)), n = ids.length, dentro = ids.reduce((s, p) => s + por.get(p).length, 0)
  if (!dentro) return 'Están las 52 provincias por repoblar.'
  return [
    `${varias(dentro, 'Vive una persona', `Viven ${dentro} personas`)} en ${varias(n, 'una provincia', `${n} provincias`)}${lejos ? ` y ${varias(lejos, 'una', lejos)}, fuera de España` : ''}.`,
    sin > 0 && `${varias(sin, 'Una está', `${sin} están`)} sin empadronar.`,
    n < 52 ? `${varias(52 - n, 'Queda una', `Quedan ${52 - n}`)} por repoblar.` : 'No queda ninguna vacía.',
  ].filter(Boolean).join(' ')
}

// El mapa de la gente. Lo que se mira va en la dirección (/mapa?p=28), para poder compartirlo
export function Mapa() {
  const [gente, ponGente] = useState(null), [falla, ponFalla] = useState(false), [ahora, ponAhora] = useState(''), [mia, ponMia] = useState(null), [letras, ponLetras] = useState(false)
  const svg = useRef(null), marco = useRef(null), ficha = useRef(null)
  const soyYo = g => mismaArroba(g.a, mia?.a)

  useEffect(() => {
    const p = new URLSearchParams(location.search).get('p') ?? '', bien = Object.hasOwn(SITIOS, p) ? p : ''; ponAhora(bien); ponMia(yo())
    // En el móvil el mapa es más ancho que la pantalla: se centra en la provincia que se mira, o en Madrid
    const m = marco.current; m.scrollLeft = (GEO[bien] ?? GEO['28']).x / 1008 * m.scrollWidth - m.clientWidth / 2
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => ponLetras(true)) // el sitio de las fotos depende de lo que ocupan los nombres
  }, [])

  useEffect(() => { // se pregunta cada medio minuto, por si llega alguien
    let vale = true, antes = ''
    const trae = async () => {
      try {
        const r = await fetch('/api/mapa', { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw r.status
        const l = (await r.json()).gente, f = JSON.stringify(l); if (vale && f !== antes) { antes = f; ponGente(l) }
      } catch { if (vale && !antes) ponFalla(true) }
    }
    trae(); const reloj = setInterval(() => { if (!document.hidden) trae() }, 3e4)
    return () => { vale = false; clearInterval(reloj) }
  }, [])

  // Provincia → quién vive. Primero, donde más gente hay; dentro de cada una, tú
  const por = useMemo(() => {
    const m = Map.groupBy(gente ?? [], g => g.p ?? FALTA)
    const ids = [...m.keys()].sort((a, b) => raro(a) - raro(b) || m.get(b).length - m.get(a).length || nombre(a).localeCompare(nombre(b), 'es', { numeric: true }))
    return new Map(ids.map(p => [p, m.get(p).sort((a, b) => soyYo(b) - soyYo(a))]))
  }, [gente, mia])

  const mira = p => { ponAhora(p); history.replaceState(null, '', p ? `/mapa?p=${p}` : '/mapa') }
  const eligio = useRef(''); useEffect(() => { // en el móvil la lista queda debajo del mapa
    if (eligio.current !== ahora && ahora && gente && matchMedia('(max-width:860px)').matches) ficha.current?.scrollIntoView({ block: 'center', behavior: quieto() ? 'instant' : 'smooth' })
    eligio.current = ahora
  }, [ahora])

  const ids = Object.keys(GEO), conRotulo = [...ids, ...RAROS.filter(p => por.has(p))]
  return (
    <>
      <main className={css.pagina}>
        <Link className={css.casa} href="/"><img src="/bandera.svg" width="72" height="48" alt="" />República del Simcluster</Link>
        <h1>Quién vive en cada provincia</h1>
        <div className={css.lado}>
          <p className={css.resumen} role="status">{gente ? resume(por) : falla && 'No se ha podido cargar quién vive en cada una. Recarga la página.'}</p>
          {gente && !mia?.j && <Link className={`boton ${css.saca}`} href="/">{mia ? 'Sella tu DNIA' : 'Saca tu DNIA'}</Link>}
          <div className={css.campo}>
            <label htmlFor="ir">Ver una provincia</label>
            <select id="ir" value={ahora} onChange={e => mira(e.target.value)}>
              <option value="">Todas</option>
              {PROVINCIAS_Y_RAROS.map(p => <option key={p} value={p}>{largo(p)}</option>)}
            </select>
          </div>
          {gente && (ahora || por.size > 0) && <div ref={ficha} className={css.ficha}>
            {(ahora ? [ahora] : [...por.keys()]).map(p => <Grupo key={p} p={p} gente={por.get(p) ?? []} sola={!!ahora} soyYo={soyYo} />)}
            {ahora && <button type="button" className="enlace" onClick={() => mira('')}>Ver todas</button>}
          </div>}
        </div>
        <div className={css.marco} ref={marco}>
          <svg ref={svg} className={css.mapa} viewBox="0 34 1008 722" role="img" aria-label="Mapa de las 52 provincias con las fotos de quien vive en cada una. La misma gente está en la lista.">
            <path d={CANARIAS} className={css.recuadro} />
            {/* La elegida va la última, para que su borde quede encima */}
            <g className={css.tierra}>{ids.toSorted((a, b) => (a === ahora) - (b === ahora)).map(id => <path key={id} data-id={id} d={GEO[id].d} fill={TIERRA[GEO[id].c]} className={id === ahora ? css.sel : ''} onClick={() => mira(id)} />)}</g>
            <g className={css.letras}>{conRotulo.map(id => <Rotulo key={id} id={id} elegido={id === ahora} />)}</g>
            {letras && <Caras svg={svg} por={por} soyYo={soyYo} mira={mira} />}
          </svg>
        </div>
      </main>
      <footer className={css.pie}><p>Las fotos de perfil las sirve <a href="https://unavatar.io">Unavatar</a>. Límites provinciales del Instituto Geográfico Nacional, CC BY 4.0. Sale toda la lista. Si estás y no quieres, quítate desde tu DNIA o díselo a <a href="https://x.com/jgarcelan">@jgarcelan</a>.</p></footer>
    </>
  )
}

function Rotulo({ id, elegido }) {
  const { x, guia, lineas } = rotulo(id)
  return <>
    {guia && <path d={guia} className={css.guia} />}
    <text data-rotulo={id} className={`${enElMar(id) ? css.mar : ''} ${elegido ? css.sel : ''}`}>{lineas.map(l => <tspan key={l.y} x={x} y={l.y}>{l.texto}</tspan>)}</text>
  </>
}

function Grupo({ p, gente, sola, soyYo }) {
  return <>
    <h2>{nombre(p)}</h2>
    {sola && <p className={css.frase}>{largo(p)}. {SITIOS[p][2]}</p>}
    {gente.length ? <ul className={css.gente}>{gente.map(g => <Persona key={g.a} g={g} tuya={soyYo(g)} />)}</ul> : <p className={css.frase}>Aquí no vive nadie todavía.</p>}
  </>
}

function Persona({ g, tuya }) {
  const [falla, ponFalla] = useState(false)
  return (
    <li>
      <Link href={g.ver} prefetch={false} className={tuya ? css.tuya : ''}>
        <img src={falla ? figura(g.a) : foto(g)} onError={() => ponFalla(true)} alt="" width="48" height="60" loading="lazy" />
        <span><b>@{g.a}</b>{g.k && <span>{g.k}</span>}</span>
      </Link>
    </li>
  )
}
