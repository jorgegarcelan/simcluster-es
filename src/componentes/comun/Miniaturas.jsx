import { useEffect, useMemo, useState } from 'react'
import { numero } from '../../lib/comun/panel.js'
import { ARTICULOS } from '../../lib/comun/constitucion.js'
import { concurso, CONCURSOS, enOrden, primera, queEspera, plazo } from '../../lib/comun/concursos.js'
import { embajada } from '../../lib/comun/embajadas.js'
import { ETAPAS } from '../../lib/comun/etapas.js'
import { GEO } from '../../lib/comun/geo.js'
import { imagen } from '../../lib/comun/imagenes.js'
import { Buril } from '../diseno/Buril.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { mide } from '../diseno/mide.js'
import { Piel } from '../diseno/Piel.jsx'
import { Sello } from '../diseno/Sello.jsx'
import { chapita } from '../embajadas/chapa.js'
import { largo, nivel, nombre } from '../mapa/provinciasDelMapa.js'
import { trae } from './participa.js'
import { Retrato } from './Retrato.jsx'
import css from './miniaturas.module.css'

// Lo que enseña cada página en el menú, con lo que hay ahora mismo. Se carga al abrirlo por primera vez, y se queda para las siguientes
let sabe = {}
const PIDE = ['panel', 'concursos', 'ideas', 'fundadores']
export function useDatos() {
  const [d, ponD] = useState(sabe)
  useEffect(() => { let vale = true; for (const r of PIDE) trae(r).then(x => { sabe = { ...sabe, [r]: x }; if (vale) ponD(sabe) }, () => {}); return () => { vale = false } }, []) // sin datos se queda el dibujo
  return d
}
const porProvincia = d => Object.entries(Object.groupBy((d.panel?.gente ?? []).filter(g => GEO[g.p]), g => g.p)).sort((a, b) => b[1].length - a[1].length)
const abierto = d => { const l = enOrden(d.concursos?.concursos ?? CONCURSOS); return concurso((l.find(c => c.abierto && !c.espera) ?? l[0]).id, d.concursos?.concursos) }

// Lo que dice la carta de cada sección: [título, renglón, botón, adónde va]
export const CARTAS = {
  País: d => { const n = d.panel?.gente.length, p = porProvincia(d).length; return [n ? `${n} personas en ${p} provincias` : 'Quién vive en cada provincia', n && `Quedan ${52 - p} por estrenar`, 'Ver el mapa', '/mapa'] },
  Participa: d => { const c = abierto(d); return [c.titulo, c.espera ? queEspera(c) : `Se vota ${plazo(c)}.`, c.espera ? 'Ver las bases' : 'Votar', `/concursos/${c.id}`] },
  Estado: () => ['Nosotros, la gente del Simcluster', `${ARTICULOS.length} artículos, y se pueden enmendar`, 'Leer la Constitución', '/constitucion'],
  Nosotros: () => ['Un país ficticio hecho en X', 'Por la gente de tech e IA de España', 'Qué es', '/que-es'],
}
// Lo que va al lado del nombre de cada página
export const CUENTAS = {
  '/provincias': d => d.panel && `${52 - porProvincia(d).length} libres`,
  '/embajadas': d => d.panel?.embajadas.length,
  '/gente': d => d.panel?.gente.length,
  '/concursos': d => d.concursos?.concursos.length,
  '/ideas': d => d.ideas?.ideas.length,
  '/constitucion': () => `${ARTICULOS.length} artículos`,
  '/boletin': () => `Núm. ${numero(new Date())}`,
  '/hoja-de-ruta': () => `${ETAPAS.filter(e => e.ahora).length} de ${ETAPAS.length}`,
  '/fundadores': d => d.fundadores?.fundadores.length,
}

// Las tres placas del menú, sin escudo ni letra pequeña, que a ese tamaño no se verían
const Chapa = ({ e }) => { const tapa = useMemo(() => chapita(e), [e]); return <Piel tapa={tapa} cerrada className={css.metal} /> }
const EN_EL_MAPA = { x: 236, y: 92, w: 760, h: 580 }, LEJOS = ['35', '38', '51', '52'] // Canarias, Ceuta y Melilla no caben en uno tan pequeño
const turno = i => ({ '--i': i })

// Cada dibujo está quieto hasta que se pasa por encima. Lo que se mueve lo dice --anda, que pasa de 0 a 1 en menu.module.css
const DIBUJOS = {
  // La gente, en su provincia. Al pasar, saltan de oeste a este
  '/mapa'({ d }) {
    const l = porProvincia(d).filter(([p]) => !LEJOS.includes(p)), por = Object.fromEntries(l), { x, y, w, h } = EN_EL_MAPA
    return <div className={css.mapa}><svg viewBox={`${x} ${y} ${w} ${h}`}>{Object.entries(GEO).filter(([p]) => !LEJOS.includes(p)).map(([p, g]) => <path key={p} d={g.d} data-n={nivel(por[p]?.length ?? 0)} />)}</svg>{l.slice(0, 8).sort(([a], [b]) => GEO[a].x - GEO[b].x).map(([p, [g]], i) => <Retrato key={p} de={g} width="24" height="30" style={{ ...turno(i), left: `${(GEO[p].x - x) / w * 100}%`, top: `${(GEO[p].y - y) / h * 100}%` }} />)}</div>
  },
  // Un poste con tres carteles de carretera. Al pasar se dan la vuelta, y por detrás está el nombre de antes, tachado como al salir de un pueblo
  '/provincias'({ d }) { const l = porProvincia(d).slice(0, 3).map(([p]) => p); return <ul className={css.carteles}>{(l.length ? l : ['28', '08', '41']).map((p, i) => <li key={p} style={turno(i)}>{[nombre(p), largo(p)].map((n, k) => <span key={k} style={{ '--mide': mide(n) }}>{n}</span>)}</li>)}</ul> },
  '/embajadas'({ d }) { const l = (d.panel?.embajadas ?? []).slice(-3).map(x => embajada(x.e)); return <ul className={css.placas} style={{ '--medio': Math.max(0, l.length - 1) / 2 }}>{(l.length ? l : ['Embajada']).map((e, i, { length }) => <li key={e} style={turno(length - 1 - i)}><Chapa e={e} /></li>)}</ul> },
  '/gente'({ d }) { const l = (d.panel?.gente ?? []).slice(0, 24); return <div className={css.caras}>{[0, 1, 2].map(f => <p key={f}>{l.filter((_, i) => i % 3 === f).map(g => <Retrato key={g.a} de={g} width="44" height="55" />)}</p>)}</div> },
  '/concursos'({ d }) {
    const c = d.concursos?.concursos.map(x => primera(concurso(x.id), x.candidaturas)).find(x => x?.imagenes)
    return <div className={css.abanico}>{c ? c.imagenes.slice(0, 3).map((n, i) => { const { src, width, height } = imagen(n); return <img key={n} src={src} style={{ ...turno(i), '--forma': width / height }} alt="" /> }) : <><img src="/menu/dnia.webp" style={{ ...turno(0), '--forma': 560 / 380 }} alt="" /><i style={turno(1)} /><i style={turno(2)} /></>}</div>
  },
  // La idea con más firmas. Al pasar, las últimas se vuelven a escribir
  '/ideas'({ d }) { const i = d.ideas?.ideas.toSorted((a, b) => b.firmas - a.firmas)[0]; return <div className={css.nota}><p className="lapiz">{i?.texto ?? 'Lo que le falta al país.'}</p><ul>{(i?.ultimas ?? []).slice(0, 3).map((a, n) => <li key={a} style={turno(n)}><Firma a={a} /></li>)}</ul>{i && <b>{i.firmas} firmas</b>}</div> },
  '/citaciones'() { return <div className={css.cedula}><p><img src="/bandera.svg" width="60" height="40" alt="" /><b>Citación</b></p><p>Se cita a</p><p className="lapiz">@quien_falte</p><dl><dt>Plazo</dt><dd>Ayer</dd></dl><span className="tampon">Urgente</span></div> },
  '/constitucion'() { return <div className={css.libro} style={{ '--figura': 'url(/menu/libro.webp)' }}><img src="/menu/libro.webp" width="560" height="564" alt="" /></div> },
  '/boletin'({ d }) { return <div className={css.gaceta}><div><p>Boletín Oficial</p><p><span>Núm. {numero(new Date())}</span><span>República del Simcluster</span></p><ul className="libro">{(d.panel?.gente ?? []).filter(g => g.k).slice(-7).map(g => <li key={g.a}>Se nombra a @{g.a} {g.k}.</li>)}</ul></div></div> },
  '/que-es'() { return <div className={css.carne} style={{ '--figura': 'url(/menu/dnia.webp)' }}><img src="/menu/dnia.webp" width="560" height="380" alt="" /></div> },
  '/hoja-de-ruta'() { return <ol className={css.ruta}>{ETAPAS.map((e, i) => <li key={e.id} data-ahora={e.ahora} style={turno(i)}><b>{e.n}</b><span>{e.titulo}</span></li>)}</ol> },
  '/fundadores'({ d }) { return <ul className={css.sellos}>{(d.fundadores?.fundadores ?? []).slice(0, 3).map((x, n) => <li key={x.a} style={turno(n)}><Sello a={x.a} n={n + 1} foto={x.foto} /></li>)}</ul> },
  // Al pasar, el buril borra la raya y la vuelve a grabar
  '/marca'() { return <div className={css.muestra}><p><span>Buril</span><span>Buril</span><svg viewBox="0 0 100 100"><g transform="scale(.32)"><Buril gira={-52} /></g></svg></p><ul>{['--papel', '--verde-bandera', '--verde', '--amarillo', '--rojo-bandera', '--rojo-oscuro'].map((c, i) => <li key={c} style={{ ...turno(i), background: `var(${c})` }} />)}</ul></div> },
}
export function Miniatura({ de, d }) { const D = DIBUJOS[de]; return <D d={d} /> }
