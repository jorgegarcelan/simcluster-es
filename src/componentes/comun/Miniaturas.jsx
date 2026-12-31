import { useEffect, useState } from 'react'
import { numero } from '../../lib/comun/panel.js'
import { ARTICULOS } from '../../lib/comun/constitucion.js'
import { concurso, CONCURSOS, enOrden, primera, queEspera, plazo } from '../../lib/comun/concursos.js'
import { embajada } from '../../lib/comun/embajadas.js'
import { ETAPAS } from '../../lib/comun/etapas.js'
import { GEO } from '../../lib/comun/geo.js'
import { imagen } from '../../lib/comun/imagenes.js'
import { Sello } from '../diseno/Sello.jsx'
import { nivel, nombre } from '../mapa/provinciasDelMapa.js'
import { Silueta } from '../mapa/Silueta.jsx'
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

const DIBUJOS = {
  '/mapa'({ d }) { const por = Object.fromEntries(porProvincia(d)); return <svg className={css.mapa} viewBox="196 92 800 500">{Object.entries(GEO).filter(([p]) => !['35', '38', '51', '52'].includes(p)).map(([p, g]) => <path key={p} d={g.d} data-n={nivel(por[p]?.length ?? 0)} />)}</svg> },
  '/provincias'({ d }) { const l = porProvincia(d).slice(0, 3); return <ol className={css.podio}>{(l.length ? l : [['28', []], ['08', []], ['41', []]]).map(([p, g]) => <li key={p}><Silueta p={p} />{g.length > 0 && <b>{g.length}</b>}<span>{nombre(p)}</span></li>)}</ol> },
  '/embajadas'({ d }) { const l = (d.panel?.embajadas ?? []).slice(-3).map(x => embajada(x.e)); return <div className={css.placas}>{(l.length ? l : ['Embajada']).map(e => <p key={e}><small>Embajada en</small>{e}</p>)}</div> },
  '/gente'({ d }) { return <div className={css.caras}>{(d.panel?.gente ?? []).slice(0, 21).map(g => <Retrato key={g.a} de={g} width="44" height="55" />)}</div> },
  '/concursos'({ d }) { const c = d.concursos?.concursos.map(x => primera(concurso(x.id), x.candidaturas)).find(x => x?.imagenes); return <div className={css.abanico}>{c ? c.imagenes.slice(0, 3).map(i => <img key={i} {...imagen(i)} alt="" />) : <img src="/menu/dnia.webp" width="560" height="380" alt="" />}</div> },
  '/ideas'({ d }) { const i = d.ideas?.ideas.toSorted((a, b) => b.firmas - a.firmas)[0]; return <div className={css.nota}><p className="lapiz">{i?.texto ?? 'Lo que le falta al país.'}</p>{i && <b>{i.firmas} firmas</b>}</div> },
  '/citaciones'() { return <div className={css.cedula}><p><img src="/bandera.svg" width="60" height="40" alt="" /><b>Citación</b></p><p>Se cita a</p><p className="lapiz">@quien_falte</p><span className="tampon">Urgente</span></div> },
  '/constitucion'() { return <img className={css.libro} src="/menu/libro.webp" width="560" height="564" alt="" /> },
  '/boletin'({ d }) { return <div className={css.gaceta}><p>Boletín Oficial</p><p><span>Núm. {numero(new Date())}</span><span>República del Simcluster</span></p><ul className="libro">{(d.panel?.gente ?? []).filter(g => g.k).slice(-4).map(g => <li key={g.a}>Se nombra a @{g.a} {g.k}.</li>)}</ul></div> },
  '/que-es'() { return <img className={css.carne} src="/menu/dnia.webp" width="560" height="380" alt="" /> },
  '/hoja-de-ruta'() { return <ol className={css.ruta}>{ETAPAS.map(e => <li key={e.id} data-ahora={e.ahora}><b>{e.n}</b><span>{e.titulo}</span></li>)}</ol> },
  '/fundadores'({ d }) { return <div className={css.sellos}>{(d.fundadores?.fundadores ?? []).slice(0, 4).map((x, n) => <Sello key={x.a} a={x.a} n={n + 1} foto={x.foto} />)}</div> },
  '/marca'() { return <div className={css.muestra}><p>Buril</p><ul>{['--papel', '--verde-bandera', '--verde', '--amarillo', '--rojo-bandera', '--rojo-oscuro'].map(c => <li key={c} style={{ background: `var(${c})` }} />)}</ul></div> },
}
export function Miniatura({ de, d }) { const D = DIBUJOS[de]; return <D d={d} /> }
