import Link from 'next/link'
import { useRef } from 'react'
import { cierra, concurso, dinero, primera } from '../../lib/comun/concursos.js'
import { aQueVa } from '../../lib/comun/constitucion.js'
import { MUESTRA } from '../../lib/comun/disenos.js'
import { CAMPO, CORONA, DIFF, GRUESO, LLAVES, NODOS, PUERTA, RED } from '../../lib/comun/escudo.js'
import { GEO } from '../../lib/comun/geo.js'
import { semilla } from '../../lib/comun/grabado.js'
import { imagen } from '../../lib/comun/imagenes.js'
import { Moneda } from '../comun/Dinero.jsx'
import { firmas } from '../comun/participa.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { Cantoneras, Celo, Clip, Grapa } from '../diseno/Pegado.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Dnia } from '../portada/Dnia.jsx'
import { PRINCIPALES } from '../marca/tintas.js'
import { caben } from './dibujos.jsx'
import css from './anexos.module.css'

// Lo que hay pegado en la hoja de al lado de cada artículo. Los nombres son los de «anexo», en articulos.jsx
// Cada uno recibe { g, todo, gente, ideas }: quién eres y lo que contestan /api/concursos, /api/mapa y /api/ideas, que pueden no haber llegado
const sortea = (l, n) => { const dia = new Date().toDateString(); return l.map(x => [semilla(x.a + dia), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, x]) => x) } // cada día salen otras personas
const gira = (a, grados) => ({ rotate: `${((semilla(a) % 21 / 10 - 1) * grados).toFixed(1)}deg` })
const abierto = (todo, id) => todo?.concursos.find(x => x.id === id)?.abierto !== false

// Fotos de carné, y el hueco de la tuya
function Fotos({ g, gente }) {
  const yo = g?.j && gente?.find(x => mismaArroba(x.a, g.a)), l = sortea(gente?.filter(x => x.ver && x !== yo) ?? [], 8)
  const foto = x => <a href={x.ver.replace(/\?.*/, '')}><Retrato de={x} width={132} /><span className="lapiz">{x.a}</span></a>
  if (!gente) return null
  return <ul className={css.fotos}>
    {l.slice(0, 4).map(x => <li key={x.a} style={gira(x.a, 5)}>{foto(x)}<Grapa /></li>)}
    <li className={css.tuya} style={{ rotate: '-2deg' }}>{yo ? <>{foto(yo)}<Grapa /></> : <a className={css.hueco} href={g?.a ? '/perfil' : '/api/x'}><span className="lapiz">falta la tuya</span></a>}</li>
    {l.slice(4).map(x => <li key={x.a} style={gira(x.a, 5)}>{foto(x)}<Grapa /></li>)}
  </ul>
}

// Los cargos, en cinta de rotular
const CINTAS = ['--verde', '--rojo', '--boli', '--tinta'], corta = t => t.split(' ').reduce((l, p) => { const u = l.at(-1); if (u && `${u} ${p}`.length <= 21) l[l.length - 1] = `${u} ${p}`; else l.push(p); return l }, [])
function Cargos({ gente }) {
  let caben = 15.3 // renglones: los de cada cinta y uno para la arroba
  return gente && <ul className={css.cargos}>{sortea(gente.filter(x => x.k), 12).filter(x => { const n = corta(x.k).length + 1.3; if (n > caben) return false; caben -= n; return true }).map((x, i) => (
    <li key={x.a} style={{ '--cinta': `var(${CINTAS[i % 4]})`, ...gira(x.a, 1.6) }}><p>{corta(x.k).map(t => <b key={t}>{t}</b>)}</p><span className="lapiz">{x.a}</span></li>
  ))}</ul>
}

function MiDnia({ g }) {
  const lienzo = useRef(null), d = g ? { arroba: g.a, numero: g.n, fecha: +new Date(g.t ?? Date.UTC(2026, 11, 27, 12)), cargo: g.k?.[0], provincia: g.p, pais: g.e, sellado: g.j, ver: g.ver } : {}
  return <div className={css.dnia}><div><Dnia ref={lienzo} d={d} golpe={0} /><Cantoneras /></div>{g !== undefined && <Link className="boton hueco" href="/perfil">{g ? 'Ver tu pasaporte' : 'Sacar el tuyo'}</Link>}</div>
}

// El mapa, que ha estado doblado en ocho. Cuanta más gente, más tinta; la tuya, en amarillo
function Mapa({ g, gente }) {
  const por = Object.groupBy(gente ?? [], x => x.p ?? ''), tinta = id => g?.p === id ? 'var(--amarillo)' : `color-mix(in srgb,var(--verde) ${[0, 25, 45, 70, 100][Math.min(por[id]?.length ?? 0, 4)]}%,var(--papel-claro))`
  return <Link className={css.mapa} href="/mapa" aria-label="El mapa de la República"><svg viewBox="-10 84 1020 656" aria-hidden="true">{Object.entries(GEO).map(([id, { d }]) => <path key={id} d={d} style={{ fill: tinta(id) }} />)}</svg><Celo /></Link>
}

// El diff del que sale la bandera, impreso, y una muestra de su tela, cortada con tijeras de picos
const picos = (n, m, p) => [...Array.from({ length: n * 2 }, (_, i) => [i / n / 2 * 100, i % 2 ? 0 : p]), ...Array.from({ length: m * 2 }, (_, i) => [i % 2 ? 100 : 100 - p * .7, i / m / 2 * 100]), ...Array.from({ length: n * 2 }, (_, i) => [100 - i / n / 2 * 100, i % 2 ? 100 : 100 - p]), ...Array.from({ length: m * 2 }, (_, i) => [i % 2 ? 0 : p * .7, 100 - i / m / 2 * 100])].map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')
const CORTE = `polygon(${picos(30, 20, 2.4)})`
const Tela = () => <div className={css.tela}><pre className={css.diff}>{DIFF.map(([s, t]) => <span key={t} className={{ '-': css.quita, '+': css.pone }[s]}>{s}{t}{'\n'}</span>)}</pre><div className={css.muestra}><div style={{ clipPath: CORTE }}><img src="/bandera.svg" alt="La bandera de la República" /></div><Grapa /></div><p className="lapiz"><span>#cf2232</span><span>#1a8f5a</span></p></div>

// La lámina del escudo, desmontado, con el nombre de cada pieza
const [LLAVE, OTRA] = LLAVES.split(/(?<=Z)/), Pieza = ({ d }) => <><path className={css.sombra} d={d} transform="translate(4 4)" /><path d={d} /></>
const Blason = () => (
  <svg className={css.blason} viewBox="0 0 400 400" role="img" aria-label="El escudo, desmontado: la corona mural, el campo con un cluster de siete nodos y una llave a cada lado">
    <defs><pattern id="buril" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 1.5H3" /></pattern></defs>
    <path className={css.recuadro} d="M6 6H394V394H6ZM13 13H387V387H13Z" />
    <g className={css.piezas} transform="translate(50 76) scale(1.5)">
      <g transform="translate(0 -11)"><Pieza d={CORONA} /><path className={css.tinta} d={PUERTA} /></g>
      <Pieza d={CAMPO} /><path strokeWidth={GRUESO} d={RED} /><path className={css.tinta} d={NODOS} />
      <g transform="translate(-16 0)"><Pieza d={LLAVE} /></g><g transform="translate(16 0)"><Pieza d={OTRA} /></g>
    </g>
    <g className={css.nombres}><text x="200" y="70">Corona mural</text><text x="82" y="362">Llave</text><text x="318" y="362">Llave</text><text x="200" y="362">Cluster</text></g>
  </svg>
)

// Las tintas de la marca, en un abanico de muestras
const Tintas = () => <div className={css.tintas}><ul>{PRINCIPALES.map(([id, nombre, hex], i) => <li key={id} style={{ '--i': i, '--h': `var(--${id})` }}><p><b>{nombre}</b>{hex}</p></li>)}</ul><p className="lapiz">el amarillo, con cuidado</p></div>

// El dinero, como va. Mientras se vota, si lo que va primero no lleva imágenes, la moneda está calcada a lápiz
function LaMoneda({ todo }) {
  const va = dinero(todo?.concursos), c = concurso('moneda', todo?.concursos), prueba = abierto(todo, 'moneda') && <p className="lapiz">prueba de imprenta, sin valor hasta el {cierra(c)}</p>
  return va?.imagenes ? <div className={css.dinero}>{va.imagenes.slice(0, 2).map(n => <img key={n} {...imagen(n)} alt="" />)}{prueba}</div> : <div className={css.moneda}><Moneda d={MUESTRA} nombre={va?.texto ?? ''} cruz lapiz={!!prueba} />{prueba}</div>
}

// El DNIA que va ganando. Mientras no haya ninguno con imágenes, la plantilla en blanco
function ElDiseno({ todo }) {
  const va = primera(concurso('dnia', todo?.concursos), todo?.concursos.find(x => x.id === 'dnia')?.candidaturas)
  return todo && <div className={css.dinero}><img {...(va?.imagenes ? imagen(va.imagenes[0]) : { src: '/plantillas/dnia-anverso.svg', width: 1600, height: 1000 })} alt={va?.imagenes ? `El diseño de «${va.texto}»` : 'La plantilla del DNIA, sin rellenar'} /></div>
}

// El escudo con la cinta en blanco, donde irá el lema
const Lema = () => (
  <svg className={css.lema} viewBox="0 0 320 330" role="img" aria-label="El escudo, a lápiz, con la cinta del lema en blanco">
    <path className={css.guias} d="M160 -12V322M14 72H306M83 8V194M237 8V194" />
    <Escudo x="50" y="0" width="220" height="220" />
    <path d="M22 238C80 262 240 262 298 238L304 280C240 306 80 306 16 280ZM22 238L4 262L16 280M298 238L316 262L304 280M22 238L40 270L16 280M298 238L280 270L304 280" />
    <path d="M60 277l4 1M88 282l6 1M120 285h7M154 286h8M190 285l7-.5M226 281l6-1M256 277l5-1" />
  </svg>
)

// Un recorte de un periódico que todavía no se llama de ninguna manera
const Prensa = () => (
  <div className={css.prensa}><article>
    <p className={css.cabecera}><i /><span className="libro">28 de diciembre de 2026. Edición única</span></p>
    <h3 className="libro">La República busca quien cuente lo que pasa en la República</h3>
    <div className="libro"><p>De momento no hay televisión, ni diario en papel, ni periódico digital. Las noticias se dan en X y se desmienten en las respuestas.</p><p>Fuentes cercanas a sí mismas aseguran que los tres medios saldrán a concurso. Preguntadas por la fecha, pusieron un pulgar arriba.</p></div>
  </article><Celo /></div>
)

// Las esquinas ya están pegadas. Faltan las fotos
const Gobierno = () => <ul className={css.gobierno}>{['Presidencia', 'Ministerio', 'Ministerio', 'Ministerio', 'Ministerio'].map((t, i) => <li key={i}><Cantoneras /><span className="lapiz">{t}</span></li>)}</ul>

// Las enmiendas más firmadas, vayan al artículo que vayan
function Enmiendas({ ideas }) {
  const l = ideas?.filter(i => i.articulo).toSorted((a, b) => b.firmas - a.firmas)
  return ideas && <div className={css.enmiendas}>
    {caben(l, 14).map((x, i) => <article key={x.id} style={gira(x.id, 1.6)}><h3>{aQueVa(x.articulo)}</h3><p className="libro">{x.texto}</p><p><b>@{x.a}</b> {x.firmas ? firmas(x.firmas) : 'Sin firmas todavía'}</p>{!i && <Clip />}</article>)}
    {!l.length && <article><p className="libro">Todavía no hay ninguna enmienda.</p><Clip /></article>}
    <Link className="boton hueco" href="/ideas?etapa=enmiendas">{l.length ? 'Ver las enmiendas' : 'Escribir la primera'}</Link>
  </div>
}

export const ANEXOS = { fotos: Fotos, cargos: Cargos, dnia: MiDnia, diseno: ElDiseno, mapa: Mapa, tela: Tela, blason: Blason, tintas: Tintas, moneda: LaMoneda, lema: Lema, prensa: Prensa, gobierno: Gobierno, enmiendas: Enmiendas }
