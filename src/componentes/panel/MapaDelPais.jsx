import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ruta } from '../../lib/comun/embajadas.js'
import { GEO } from '../../lib/comun/geo.js'
import { buscaGente, cuentaDerbi, derbi, enX, num } from '../../lib/comun/panel.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba, quieto } from '../comun/sesion.js'
import { Icono } from '../diseno/Icono.jsx'
import { Busca } from '../mapa/Busca.jsx'
import { FUERA, largo, nombre, SITIOS, VISTA } from '../mapa/provinciasDelMapa.js'
import { Rotulos, Tierra } from '../mapa/Territorio.jsx'
import { Barrita, Tarjeta, Va } from './piezas.jsx'
import css from './panel.module.css'

// De qué va el color del mapa: a quién se cuenta en cada provincia
const CAPAS = [['poblacion', 'gente', 'Población', () => true, 'gente'], ['paro', 'paro', 'Paro', g => !g.k, 'gente sin cargo'], ['sumergida', 'sumergida', 'Sin sellar', g => !g.j, 'DNIA sin sellar']], CARAS = 8

// El mapa, que se colorea por lo que se elija, y al lado la provincia que se mira. De entrada, la tuya
export function MapaDelPais({ g, c }) {
  const [capa, ponCapa] = useState(0), [elegida, ponElegida] = useState(null), [busco, ponBusco] = useState(''), marco = useRef(null), ficha = useRef(null), { push } = useRouter()
  const suya = GEO[g?.p] && g.p, mayor = useMemo(() => [...c.por].reduce((m, x) => x[1].length > (m?.[1].length ?? 0) ? x : m, null)?.[0], [c.por]), p = elegida ?? (suya || mayor || '28')
  const por = useMemo(() => new Map([...c.por].map(([id, l]) => [id, l.filter(CAPAS[capa][3])]).filter(([, l]) => l.length)), [c.por, capa])
  const todos = useMemo(() => new Map([...c.por, [FUERA, c.gente.filter(x => x.p === FUERA)]]), [c]), soyYo = capa ? undefined : x => mismaArroba(x.a, g?.a)
  useEffect(() => { const m = marco.current, x = (GEO[p].x - VISTA.x) / VISTA.w * m.scrollWidth - m.clientWidth / 2; m.scrollTo({ left: x, behavior: elegida && !quieto() ? 'smooth' : 'instant' }) }, [p]) // en el móvil es más ancho que la pantalla
  // Quien vive fuera o no ha dicho dónde no está en este mapa, y se le busca en el otro
  const elige = (id, a = '', e) => { if (!GEO[id]) return push(e ? ruta(e) : `/mapa?p=${id}`); ponElegida(id); ponBusco(a); requestAnimationFrame(() => ficha.current?.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'instant' : 'smooth' })) }
  return (
    <div className={css.sala}>
      <section aria-label="El mapa del país">
        <div className={css.mando}>
          <fieldset className={css.capas}><legend className="oculto">De qué va el color</legend>{CAPAS.map(([id, icono, dice], i) => <label key={id}><input type="radio" name="capa" checked={i === capa} onChange={() => ponCapa(i)} /><span><Icono de={icono} />{dice}</span></label>)}</fieldset>
          <Busca gente={c.gente} por={todos} elige={elige} />
        </div>
        <div className={css.marco} ref={marco} tabIndex={0} role="group" aria-label="Mapa">
          <svg viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.w} ${VISTA.h}`} role="img" aria-label={`Mapa de las 52 provincias. Hay ${CAPAS[capa][4]} en ${por.size}`} onClick={e => { const id = e.target.closest('[data-p]')?.dataset.p; if (id) elige(id) }}>
            <Tierra por={por} elegida={p} soyYo={soyYo} />
            <Rotulos por={por} elegida={p} soyYo={soyYo} />
          </svg>
        </div>
        <p className={css.nota}>Cuanto más clara, más {CAPAS[capa][4]}. Pulsa una provincia para ver cómo va.</p>
      </section>
      <div className={css.lado} ref={ficha}><Provincia p={p} c={c} suya={p === suya} busco={busco} /></div>
    </div>
  )
}

// Cómo va una provincia y con quién se pica. busco: la arroba que se ha buscado, que va la primera
function Provincia({ p, c, suya, busco }) {
  const gente = c.por.get(p) ?? [], n = gente.length, d = derbi(p, c.por), l = busco ? gente.toSorted((x, y) => (y.a === busco) - (x.a === busco)) : gente, sin = f => gente.filter(f).length, mas = d && Math.max(d.n, d.suyos)
  const reto = d && `${nombre(p)} contra ${nombre(d.rival)}: ${num(d.n)} a ${num(d.suyos)}. ${suya ? d.suyos >= d.n ? 'Hace falta gente.' : 'No os confiéis.' : 'Esto se arregla empadronándose.'}`
  return (
    <Tarjeta id="provincia" icono="sitio" titulo={nombre(p)} dice={suya && 'La tuya'} className={css.provincia}>
      <p>{largo(p) !== nombre(p) && `${largo(p)}. `}{SITIOS[p][2]}</p>
      {n ? <>
        <ul className={css.caras} aria-label="Quién vive aquí">{l.slice(0, CARAS).map(x => <li key={x.a}><Va a={x.ver} aria-label={`@${x.a}`} title={`@${x.a}`}><Retrato de={x} width="40" height="50" loading="lazy" /></Va></li>)}</ul>
        <dl>
          <div><dt><Icono de="gente" />Viven aquí</dt><dd>{num(n)}</dd></div>
          <div><dt><Icono de="mapa" />Puesto</dt><dd>{d ? `${d.puesto}.ª de ${c.por.size}` : 'La única'}</dd></div>
          <div><dt><Icono de="paro" />Sin cargo</dt><dd>{num(sin(x => !x.k))}</dd></div>
          <div><dt><Icono de="sumergida" />Sin sellar</dt><dd>{num(sin(x => !x.j))}</dd></div>
        </dl>
        {d && <div className={css.derbi}>
          <p>{cuentaDerbi(d)}</p>
          {[[p, d.n], [d.rival, d.suyos]].map(([id, cuantos]) => <div key={id}><span>{nombre(id)}</span><Barrita v={cuantos / mas} className={id === p ? css.esta : ''} /><b>{num(cuantos)}</b></div>)}
        </div>}
      </> : <p className={css.solo}>No vive nadie todavía. La estrena quien llegue primero.</p>}
      <div className={css.pie}>
        <Va a={!n ? buscaGente(p) : d ? enX(reto, `/mapa?p=${p}`) : enX(`En ${nombre(p)} (${largo(p)}) ya hay gente. En el resto del país, no.`, `/mapa?p=${p}`)} className="boton">{!n ? 'Buscarle gente en X' : suya ? 'Pedir refuerzos en X' : 'Contarlo en X'}</Va>
        {n > 0 && <Va a={`/mapa?p=${p}`} className={css.haz}>Ver quién vive<Icono de="va" /></Va>}
      </div>
    </Tarjeta>
  )
}
