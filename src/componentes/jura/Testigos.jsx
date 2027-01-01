import { useEffect, useMemo, useRef, useState } from 'react'
import { FUERA, pais, sitio } from '../../lib/comun/embajadas.js'
import { GEO } from '../../lib/comun/geo.js'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { mismaArroba } from '../comun/sesion.js'
import { Placa } from '../embajadas/Placa.jsx'
import { Caras } from '../mapa/Caras.jsx'
import { Lienzo, Rotulos, Tierra } from '../mapa/Territorio.jsx'
import { Domicilio } from '../portada/Provincias.jsx'
import { Titulo } from './Titulo.jsx'
import css from './jura.module.css'

const RECORTADO = '(max-width:700px)' // desde dónde va el mapa recortado, como en /mapa
const dice = (p, e, fija, vecinos, abierta) => {
  const hay = vecinos === 1 ? 'una persona' : `${vecinos} personas`
  if (p && p !== FUERA) return fija ? `Son tus testigos. Vives en ${sitio(p)}${vecinos ? `, con ${vecinos === 1 ? 'otra persona' : `otras ${vecinos}`}` : ', y de momento eres la única persona'}.` : vecinos ? `En ${sitio(p)} ya hay ${hay}.` : `En ${sitio(p)} no vive nadie todavía. Serás la primera persona.`
  if (!p) return 'Son tus testigos. Toca en el mapa de dónde vienes tú.'
  if (!e) return fija ? 'Son tus testigos. Juras desde fuera de España.' : 'Juras desde fuera. Si dices el país, sales en su embajada y, si no hay, la abres tú.'
  return abierta ? 'Esta embajada ya está abierta. Sales en ella con quien ya vive allí.' : 'Esta embajada no existe todavía. La abres tú, y tu arroba se queda en la puerta.'
}
// Quién vive ya aquí, cada cual en su provincia, y de dónde viene quien jura: se elige en el mapa o en la lista. Quien vive fuera y dice el país ve la placa de su embajada, a lápiz si la va a abrir
export function Testigos({ gente, embajadas, r, p, e, fija, elige, aviso, sigue }) {
  const svg = useRef(null), [letras, ponLetras] = useState(false), [entera] = useState(() => matchMedia(RECORTADO).matches), [toque, ponToque] = useState(0), n = gente?.length ?? 0
  const soyYo = g => mismaArroba(g.a, r?.a), por = useMemo(() => Map.groupBy((gente ?? []).filter(g => GEO[g.p]), g => g.p), [gente]), turnos = useMemo(() => new Map(gente?.map((g, i) => [g.a, i / gente.length])), [gente]), cuando = g => turnos.get(g.a) ?? 0
  const vecinos = (gente ?? []).filter(g => g.p === p && !soyYo(g)).length, suya = embajadas?.find(x => x.e === e), elegida = GEO[p] ? p : undefined
  useEffect(() => { Promise.race([document.fonts.ready, new Promise(s => setTimeout(s, 2500))]).then(() => ponLetras(true)) }, []) // el sitio de las fotos depende de lo que ocupan los nombres
  const toca = (provincia, pais = '') => { elige({ provincia, pais }); ponToque(t => t + 1) } // la lista se rehace con lo que se ha tocado en el mapa
  return (
    <section className={css.testigos}>
      <div>
        <Titulo>{n > 1 ? `${n} personas viven aquí` : '¿De dónde vienes?'}</Titulo>
        <p role="status">{dice(p, e, fija, vecinos, !!suya)}</p>
        <form noValidate onSubmit={x => { x.preventDefault(); if (p) sigue() }}>
          {!fija && <Domicilio key={toque} id="desde" p={p} e={e} provincia="Dónde vives" pais="En qué país. Es opcional" elige={elige} />}
          {aviso?.mal && <p role="alert" className="mal">{aviso.texto}</p>}
          <div className={css.sigue}>{p ? <button className="boton">{fija ? 'Seguir' : p === FUERA ? `Vengo de ${e ? pais(e) : 'fuera'}` : `Vengo de ${PROVINCIAS[p][1]}`}</button> : <button className="enlace" type="button" onClick={() => toca(FUERA)}>Vivo fuera de España</button>}</div>
        </form>
      </div>
      {p === FUERA && e ? <div className={css.embajada}><Placa key={e} e={e} n={suya?.n} t={suya?.t} /></div>
        : <div className={css.mapa} data-fija={fija || undefined}><Lienzo ref={svg} aria-label="Mapa de las 52 provincias, con la foto de quien vive en cada una. También se elige en la lista." onClick={x => { const q = x.target.closest('[data-p]')?.dataset.p; if (GEO[q] && !fija) toca(q) }}>
          <Tierra por={por} elegida={elegida} soyYo={soyYo} cuando={cuando} />
          <Rotulos por={por} elegida={elegida} soyYo={soyYo} conFotos />
          {letras && <Caras svg={svg} por={por} soyYo={soyYo} cuando={cuando} entera={entera} />}
        </Lienzo></div>}
    </section>
  )
}
