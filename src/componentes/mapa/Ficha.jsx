import Link from 'next/link'
import { Fragment, useEffect, useRef } from 'react'
import { embajada, ruta } from '../../lib/comun/embajadas.js'
import { rutaDe } from '../../lib/comun/provincias.js'
import { WEB } from '../../lib/comun/web.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mide } from '../diseno/mide.js'
import { embajadas, FALTA, FUERA, largo, nombre, SITIOS } from './provinciasDelMapa.js'
import css from './ficha.module.css'

// Lo que se cuenta en X de una provincia: que se vive en ella, cuánta gente hay o que sigue vacía. De tu embajada, si has dicho el país, cuenta la gente que hay en ella
const tuit = (p, gente, yo) => {
  const tuya = !!yo, n = yo?.e ? gente.filter(g => g.e === yo.e).length : gente.length, sitio = yo?.e ? `la embajada del Simcluster en ${embajada(yo.e)}` : p === FUERA ? 'fuera de España, o sea, en Localhost' : `${nombre(p)} (${largo(p)})`
  const texto = tuya ? n === 1 ? `Vivo en ${sitio} y estoy sin vecinos.` : `Vivo en ${sitio}. Ya somos ${n}.` : n ? `En ${sitio} ya ${n === 1 ? 'vive una persona' : `viven ${n} personas`}.` : `En ${sitio} no vive nadie todavía. ¿Quién la repuebla?`
  return 'https://x.com/intent/post?' + new URLSearchParams({ text: `${texto}\n\nRepública del Simcluster: ${WEB}${p === FUERA ? `/mapa?p=${p}` : rutaDe(p)}` })
}

// La hoja de una provincia, con quien vive en ella. La de fuera de España va por embajadas. busco: la arroba que se ha buscado, que va la primera. pais: la embajada que se ha buscado, lo mismo. enfoca: si se ha abierto con un gesto de quien mira, para llevar ahí el teclado
export function Ficha({ p, gente, soyYo, busco, pais, enfoca, entra, cierra }) {
  const h = useRef(null), n = gente.length, l = busco ? gente.toSorted((a, b) => (b.a === busco) - (a.a === busco)) : gente, yo = gente.find(soyYo)
  const hay = gente.some(g => g.e), grupos = hay ? embajadas(l, busco ? l[0].e ?? '' : pais || yo?.e) : [['', l]]
  useEffect(() => { if (enfoca) h.current.focus({ preventScroll: true }) }, [p, busco, pais])
  return (
    <section className={`hoja ${css.ficha}`} aria-labelledby="ficha">
      <div className={css.cabeza}>
        <h2 id="ficha" ref={h} tabIndex={-1} style={{ '--mide': mide(nombre(p)) }}>{nombre(p)}</h2>
        <button type="button" className={css.cierra} onClick={cierra} aria-label="Ver todo el mapa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" /></svg></button>
      </div>
      <p>{p !== FALTA && `${largo(p)}. `}{SITIOS[p][2]}</p>
      {!n && <p className={css.nadie}>Aquí no vive nadie todavía.</p>}
      <div className={css.acciones}>
        {entra}
        {p === FUERA && yo && !yo.e && <Link className={`boton ${entra ? 'hueco' : ''}`} href="/perfil#sitio">Decir en qué país vives</Link>}
        {p === FUERA && <Link className="boton hueco" href="/embajadas">Ver las embajadas</Link>}
        {p !== FUERA && p !== FALTA && <Link className="boton hueco" href={rutaDe(p)}>Ver la provincia</Link>}
        {p !== FALTA && <a className="boton hueco" href={tuit(p, gente, yo)} target="_blank" rel="noopener">{n ? 'Contarlo en X' : 'Buscarle gente en X'}</a>}
      </div>
      {n > 0 && grupos.map(([e, suya]) => <Fragment key={e}>
        {hay && <h3 className={css.embajada}>{e ? <Link href={ruta(e)}>{embajada(e)}</Link> : 'Sin decir el país'} <span>{suya.length}<span className="oculto"> {suya.length === 1 ? 'persona' : 'personas'}</span></span></h3>}
        <ul className={css.gente}>{suya.map(g => (
          <li key={g.a}><Link href={g.ver} prefetch={false} className={`${soyYo(g) ? css.tuya : ''} ${g.a === busco ? css.buscada : ''}`}>
            <Retrato de={g} width="48" height="60" loading="lazy" />
            <span><b>@{g.a}</b>{g.k && <span>{g.k}</span>}</span>
          </Link></li>
        ))}</ul>
      </Fragment>)}
    </section>
  )
}
