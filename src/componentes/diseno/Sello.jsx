'use client'
import { useEffect, useRef } from 'react'
import { plancha, semilla } from '../../lib/comun/grabado.js'
import { color } from './color.js'
import { Firma } from './Firma.jsx'
import css from './sello.module.css'

// Dos planchas por sello, como en los buenos: una tinta para el marco y otra para el retrato
const TINTAS = [['--verde', '--sepia'], ['--rojo-oscuro', '--boli'], ['--boli', '--rojo-oscuro'], ['--sepia', '--verde']]
const carga = src => new Promise((bien, mal) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => bien(i); i.onerror = mal; i.src = src })

// Un sello de correos: el papel dentado, el retrato grabado, su número y su firma. foto: su dirección; sin ella, o si no carga, sale una figura
export function Sello({ a, n, foto }) {
  const hueco = useRef(null), [marco, tinta] = TINTAS[(n - 1) % TINTAS.length]
  useEffect(() => {
    let vale = true
    const pinta = foto => hueco.current.replaceChildren(plancha(a, { marco: color(marco), tinta: color(tinta), papel: color('--blanco'), escala: devicePixelRatio > 1 ? 2 : 1, foto }))
    if (foto) carga(foto).then(i => { if (vale) pinta(i) }).catch(() => { if (vale) pinta() }); else pinta()
    return () => { vale = false }
  }, [a, foto, marco, tinta])
  return (
    <div className={css.sello} style={{ '--marco': `var(${marco})` }} aria-hidden="true">
      <div className={css.papel}>
        <div className={css.marco}>
          <p className={css.correos}>Simcluster</p>
          <div className={css.retrato} ref={hueco} />
          <p className={css.pie}><b>{n}</b><span className={css.nombre}><Firma a={a} className={css.firma} /></span></p>
        </div>
      </div>
    </div>
  )
}

const larga = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }), corta = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Madrid' })
// El matasellos, que cae a medias entre el sello y el papel y dice el día. t: cuándo. a: de quién es, que da cómo cae
export function Matasellos({ t, a, className = '' }) {
  const [dia, mes, ano] = corta.formatToParts(new Date(t)).filter(p => p.type !== 'literal').map(p => p.value), s = semilla(a.toLowerCase())
  return (
    <time dateTime={t} className={`${css.mata} ${className}`} style={{ '--gira': `${s % 19 - 9}deg` }}>
      <svg viewBox="0 0 132 88" role="img" aria-label={larga.format(new Date(t))}>
        <circle cx="44" cy="44" r="41.5" strokeWidth="2.5" /><circle cx="44" cy="44" r="29.5" />
        <path d="M44 9V11M44 77V79M9 44H11M77 44H79M19.3 19.3L20.7 20.7M67.3 67.3L68.7 68.7M68.7 19.3L67.3 20.7M20.7 67.3L19.3 68.7" strokeWidth="5" />
        <path className={css.ondas} d={[20, 32, 44, 56, 68].map(y => `M${44 + Math.sqrt(41.5 ** 2 - (y - 44) ** 2) + 3} ${y}q7 -6 14 0t14 0t14 0t14 0`).join('')} strokeWidth="1.8" />
        <text x="44" y="42">{dia} {mes.replace('.', '')}</text><text x="44" y="57">{ano}</text>
      </svg>
    </time>
  )
}
