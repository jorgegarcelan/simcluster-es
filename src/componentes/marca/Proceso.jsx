'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { quieto, refresca, useYo } from '../comun/sesion.js'
import { Buril, Viruta } from '../diseno/Buril.jsx'
import { FAMILIA } from './familia.js'
import { eje, orillas, puntos, radio, raya, tensa, tiradores, traza } from './trazo.js'
import TRAZOS from './trazos.json'
import css from './proceso.module.css'

// Los pasos: [qué pasa, cómo, los segundos que dura]
const PASOS = [
  ['Empieza en otra letra', 'Special Gothic Expanded One, la que llevaba la web. Tiene licencia abierta, así que se puede cambiar.', 2.4],
  ['Se tensan las curvas', 'Los tiradores de cada curva se estiran hacia la esquina: un 40 % por fuera y un 52 % en los huecos. La letra queda más cuadrada y ocupa lo mismo.', 3],
  ['Se busca el centro', 'Un círculo que toca las dos orillas dice por dónde va el centro del trazo. Por ahí irá la raya.', 3],
  ['Se abre la raya', 'El buril es la herramienta con la que se graba la plancha de un billete, y de ahí viene el nombre. La raya engorda por el camino y acaba en punta.', 3.6],
  ['Sale la familia', 'Con los mismos puntos cambian el peso y la inclinación. De la fina a la negra, cada letra ocupa siempre el mismo ancho.', 5],
]
const suave = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
// Por dónde pasa algo que cambia con el tiempo: [[cuándo, cuánto]…]
const va = (l, t) => { const i = Math.max(1, l.findIndex(([x]) => x >= t)), [a, p] = l[i - 1], [b, q] = l[i]; return p + (q - p) * suave((t - a) / (b - a)) }
const PESO = [[0, 900], [.3, 300], [.45, 300], [.62, 700], [.8, 700], [1, 900]], CAE = [[0, 0], [.4, 0], [.58, -11], [.82, -11], [1, 0]]

// Entre un tramo y el siguiente, el buril va por el aire. Cuenta como si grabara esto
const AIRE = 190
// Hacia dónde va el trazo en ese punto, mirando un poco antes y un poco después para que la mano no tiemble
const rumbo = (e, s) => { const [a, b] = [e.en(Math.max(0, s - 60)), e.en(Math.min(e.tot, s + 60))]; return Math.atan2(a[1] - b[1], b[0] - a[0]) }
const TROZO = 340 // la viruta se parte cada tanto, y se queda donde cae

// Cómo se ha dibujado la letra, paso a paso y con la que se elija. Sin JavaScript o con menos movimiento sale ya terminada
export function Proceso() {
  const g = useYo(), [letra, ponLetra] = useState('S'), [t, ponT] = useState(PASOS.length), [corre, ponCorre] = useState(false), plano = useRef(null), marco = useRef(0), tocada = useRef(false)
  const de = TRAZOS[letra], L = useMemo(() => ({ tensada: tensa(de.c, 1), borde: orillas(tensa(de.c, 1)), ejes: eje(de.e), recta: !/[CQ]/.test(de.e) }), [de])

  const para = () => { cancelAnimationFrame(marco.current); ponCorre(false) }
  function anda(desde, hasta) {
    para(); if (quieto()) return ponT(hasta)
    let antes; ponCorre(true)
    const paso = ahora => {
      desde = Math.min(hasta, desde + (antes ? Math.min(100, ahora - antes) / 1000 : 0) / PASOS[Math.min(PASOS.length - 1, Math.floor(desde))][2]); antes = ahora; ponT(desde)
      if (desde < hasta) marco.current = requestAnimationFrame(paso); else ponCorre(false)
    }
    marco.current = requestAnimationFrame(paso)
  }
  useEffect(() => { refresca() }, [])
  // De entrada, la inicial de tu arroba
  useEffect(() => { const l = g?.a[0].toUpperCase(); if (!tocada.current && TRAZOS[l]) ponLetra(l) }, [g])
  // Empieza sola, una vez, al llegar a ella
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); if (!tocada.current && !quieto()) { tocada.current = true; anda(0, PASOS.length) } }, { threshold: .5 }); o.observe(plano.current)
    return () => { o.disconnect(); cancelAnimationFrame(marco.current) }
  }, [])

  const n = Math.min(PASOS.length - 1, Math.floor(t)), f = t - n, ancho = Math.max(de.a, 560) + 360, x0 = (ancho - de.a) / 2 - 60
  const k = n === 0 ? 0 : n === 1 ? suave((f - .12) / .7) : 1, forma = useMemo(() => traza(tensa(de.c, k)), [de, k]), abierta = n < 3 ? suave(n === 0 ? (f - .45) / .3 : 1) : 1 - suave(f / .12)
  // Los tramos del eje van uno detrás de otro: el buril acaba uno, se levanta y empieza el siguiente
  const aire = n === 3 ? AIRE : 0, todo = L.ejes.reduce((s, e) => s + e.tot + aire, -aire), hecho = (n === 2 ? suave((f - .05) / .85) : n === 3 ? suave((f - .1) / .82) : n > 3 ? 1 : 0) * todo; let falta = hecho, punta, ang = 0, alza = 0, corta = 0
  const tramos = L.ejes.map((e, i) => {
    const s = Math.min(e.tot, Math.max(0, falta)), otro = L.ejes[i + 1]
    if (!punta && falta <= e.tot) { punta = e.en(s); ang = rumbo(e, s); corta = s }
    else if (!punta && otro && falta < e.tot + aire) { const q = suave((falta - e.tot) / aire), [a, b] = [e.en(e.tot), otro.en(0)]; punta = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; ang = rumbo(e, e.tot) * (1 - q) + rumbo(otro, 0) * q; alza = Math.sin(q * Math.PI) }
    falta -= e.tot + aire; return s
  }); punta ??= L.ejes.at(-1).en(L.ejes.at(-1).tot)
  // Al empezar baja, y al acabar se va. En la mano se inclina hacia el lado contrario al que va
  const lejos = n === 3 ? 1 - suave(f / .1) + suave((f - .92) / .08) : 0, gira = -50 - 24 * Math.cos(ang) + (alza || lejos ? 0 : 1.2 * Math.sin(corta / 13)), graba = n === 3 && !alza && lejos < .02 && corta > 0
  const peso = Math.round(va(PESO, f)), cae = va(CAE, f), arriba = y => 710 - y

  const elige = e => { const l = e.target.value.slice(-1).toUpperCase(); if (!TRAZOS[l]) return; tocada.current = true; ponLetra(l); anda(0, PASOS.length) }
  return (
    <div className={css.proceso}>
      <div className={`noche ${css.plano}`} ref={plano}>
        <svg viewBox={`0 -90 ${ancho} 930`} role="img" aria-label={`La ${letra}: ${PASOS[n][0].toLowerCase()}`}>
          <path className={css.pauta} d={`M-4000 ${arriba(0)}H5000M-4000 ${arriba(710)}H5000M${x0} -400V1200M${x0 + de.a} -400V1200`} />
          {n < 4 ? <g transform={`translate(${x0} 710) scale(1 -1)`}>
            {n < 3 && k > 0 && <path className={css.antes} d={traza(de.c)} />}
            <path className={css.letra} d={forma} style={{ fillOpacity: 1 - abierta * .86 }} />
            {n < 2 && <g style={{ opacity: n ? 1 - suave((f - .88) / .12) : abierta }}><path className={css.tirador} d={tiradores(tensa(de.c, k))} /><path className={css.punto} d={puntos(de.c)} /></g>}
            {n === 2 && <g>
              {L.ejes.map((e, i) => tramos[i] > 0 && <path key={i} className={css.eje} d={`M${Array.from({ length: 49 }, (_, j) => e.en(tramos[i] * j / 48).map(Math.round).join(' ')).join('L')}`} />)}
              <circle className={css.circulo} cx={punta[0]} cy={punta[1]} r={radio(punta, L.borde)} />
            </g>}
            {n === 3 && L.ejes.map((e, i) => <path key={i} className={css.raya} d={raya(e, tramos[i], 36, L.recta)} />)}
          </g> : <text className={FAMILIA.raya} x={x0} y="710" style={{ fontVariationSettings: `'wght' ${peso},'slnt' ${cae.toFixed(2)}` }}>{letra}</text>}
          {n === 3 && f < 1 && <g style={{ opacity: 1 - suave((f - .94) / .06) }}>
            {L.ejes.map((e, i) => Array.from({ length: Math.floor((tramos[i] - 1) / TROZO) }, (_, j) => { const s = (j + 1) * TROZO, p = e.en(s), r = rumbo(e, s), k = j % 2 ? 1 : -1; return <Viruta key={`${i} ${j}`} x={x0 + p[0] - 34 * k * Math.sin(r)} y={arriba(p[1]) + 34 * k * Math.cos(r)} hacia={r * 180 / Math.PI + 70 * k} n={.9} /> }))}
            {graba && <Viruta x={x0 + punta[0]} y={arriba(punta[1])} hacia={ang * 180 / Math.PI} n={corta % TROZO / TROZO} />}
            <g transform={`translate(${x0 + punta[0] + 150 * lejos} ${arriba(punta[1]) - 190 * lejos})`}><g transform="scale(.88)"><Buril gira={gira} alza={Math.min(1, alza + lejos)} /></g></g>
          </g>}
        </svg>
        <p className={css.medida}>{n < 4 ? ' ' : `Peso ${peso}${cae < -.5 ? `, inclinada ${Math.round(-cae)}°` : ''}`}</p>
      </div>
      <div className={css.mandos}>
        <ol>{PASOS.map(([que, como], i) => <li key={que} className={i === n ? css.este : ''}><button type="button" aria-current={i === n ? 'step' : undefined} onClick={() => { tocada.current = true; anda(i, i < PASOS.length - 1 ? i + .9999 : PASOS.length) }}>{que}</button><p>{como}</p></li>)}</ol>
        <div className={css.guia}><label className="oculto" htmlFor="avance">Avanzar a mano</label><input id="avance" type="range" min="0" max={PASOS.length} step=".01" value={t} onChange={e => { tocada.current = true; para(); ponT(+e.target.value) }} aria-valuetext={PASOS[n][0]} /></div>
        <div className={css.pie}>
          <button type="button" className="boton" onClick={() => { tocada.current = true; corre ? para() : anda(t >= PASOS.length || t % 1 > .999 ? 0 : t, PASOS.length) }}>{corre ? 'Parar' : 'Ver cómo se hace'}</button>
          <label className={css.cual}>Con la letra<input value={letra} onChange={elige} onFocus={e => e.target.select()} autoCapitalize="characters" autoComplete="off" spellCheck="false" /></label>
        </div>
      </div>
    </div>
  )
}
