'use client'
import { useEffect, useState } from 'react'
import { ARTICULOS, enFrase, NUEVO, TITULOS } from '../../lib/comun/constitucion.js'
import { trae, useParticipa } from '../comun/participa.js'
import { mismaArroba } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Documento } from '../diseno/Documento.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import panel from '../panel/panel.module.css'
import { ANEXOS } from './anexos.jsx'
import { Articulo, Enmiendas, Hueco } from './Articulo.jsx'
import { DISPOSICIONES, estaPorEscribir, TEXTOS } from './articulos.jsx'
import { Carpeta } from './Carpeta.jsx'
import { comparte } from './comparte.js'
import { DIBUJOS } from './dibujos.jsx'
import { Fe, HojaDeFirmas } from './Firmantes.jsx'
import { reparte } from './reparte.js'
import css from './constitucion.module.css'

const PEGADO = { ...ANEXOS, ...DIBUJOS }
// La hoja en blanco del final: la carpeta está pensada para que se le añadan más
const FALTA = { id: NUEVO, n: ARTICULOS.length + 1, de: 'De lo que falte', dice: [{ falta: 'Lo escribes tú, y lo firma quien quiera verlo aquí a tinta.' }] }

// abre: el artículo por el que se abre, si se llega por su enlace
export function Constitucion({ abre }) {
  const { g, todo, falla } = useParticipa('concursos'), [gente, ponGente] = useState(null), [sinGente, ponSinGente] = useState(false), [ideas, ponIdeas] = useState(null), [hechos, ponHechos] = useState(null)
  useEffect(() => { trae('mapa').then(r => ponGente(r.gente), () => ponSinGente(true)); trae('ideas').then(r => ponIdeas(r.ideas), () => {}); trae('fundadores').then(r => ponHechos(r.fundadores), () => {}) }, [])

  // Un artículo que estaba en concurso ya vale cuando se cierra y alguien ha ganado
  const vota = x => TEXTOS[x.id].concurso && todo?.concursos.find(c => c.id === TEXTOS[x.id].concurso)?.abierto !== false
  const faltan = ARTICULOS.filter(x => vota(x) || estaPorEscribir(TEXTOS[x.id])).length
  const enmiendas = Object.groupBy(ideas?.filter(i => i.articulo).toSorted((x, y) => y.firmas - x.firmas) ?? [], i => i.articulo)
  const firman = gente?.filter(x => x.j), firmo = !!g?.j && g.m !== false, otras = firman?.filter(x => !mismaArroba(x.a, g?.a)) ?? [], hojas = reparte(otras), datos = { g, todo, gente, ideas, hechos }
  const pega = (que, mas) => { const Que = PEGADO[que]; return <div className={css.anexo}><Que {...datos} {...mas} /></div> }

  const pliegos = [
    { id: 'preambulo', pestana: <Escudo />, nombre: 'Preámbulo', papel: 'portada', texto: <Preambulo />, anexo: <Guarda g={g} />, guarda: true },
    { id: 'indice', nombre: 'Índice', papel: 'indice', alReves: true, anexo: <Indice l={TITULOS.slice(0, 2)} vota={vota} />, texto: <Indice l={TITULOS.slice(2)} vota={vota} resto /> },
    ...TITULOS.flatMap(t => t.articulos.map((x, i) => {
      const y = { ...x, ...TEXTOS[x.id] }
      return {
        id: x.id, suyo: !!y.concurso, pestana: !i && t.corto, titulo: `${t.nombre}${t.de ? `. ${t.de}` : ''}`, nombre: enFrase(x).replace('a', 'A'), papel: vota(x) ? 'voto' : estaPorEscribir(y) ? 'borrador' : 'oficial', pie: t.nombre, enX: comparte(x),
        texto: <div className={css.articulo}>{y.concurso ? <Hueco x={y} todo={todo} falla={falla} /> : <Articulo x={y} suyas={enmiendas[x.id]} />}</div>, anexo: pega(y.anexo),
      }
    })),
    { id: NUEVO, pestana: '+', titulo: 'Un artículo más', nombre: `Artículo ${FALTA.n}, por escribir`, papel: 'borrador', texto: <div className={css.articulo}><Articulo x={FALTA} suyas={enmiendas[NUEVO]} /></div>, anexo: pega('propuestos', { suyas: enmiendas[NUEVO] }) },
    { id: 'disposiciones', pestana: 'D', titulo: 'Disposiciones', nombre: 'Disposiciones', papel: 'oficial', texto: <Disposiciones />, anexo: pega('derogado') },
    { id: 'firmas', pestana: <Lacre />, titulo: 'Las firmas', nombre: 'Las firmas', papel: 'oficial', alReves: true, anexo: <Fe g={g} cuantas={firman && otras.length + firmo} falla={sinGente} />, texto: <HojaDeFirmas l={hojas[0]} /> },
    ...Array.from({ length: Math.ceil(Math.max(0, hojas.length - 1) / 2) }, (_, i) => ({ id: `firmas-${i + 2}`, nombre: 'Más firmas', papel: 'oficial', alReves: true, anexo: <HojaDeFirmas l={hojas[i * 2 + 1]} />, texto: <HojaDeFirmas l={hojas[i * 2 + 2]} /> })),
  ]
  return (
    <main className={`mesa ${css.pagina}`}>
      <Cabecera de="estado" titulo="Constitución" dice="Se hace entre todos, y se puede enmendar" />
      <Carpeta pliegos={pliegos} llega={abre} alAbrir={<Estado faltan={faltan} cuantas={ideas?.filter(i => i.articulo).length} />} atajos={<Articulado vota={vota} />} />
    </main>
  )
}

// Cómo va, para quien todavía no la ha abierto
const Estado = ({ faltan, cuantas }) => <p>Tiene {ARTICULOS.length} artículos{faltan ? `, y ${faltan} están por decidir` : ''}. {cuantas ? `Hay ${cuantas === 1 ? 'una enmienda presentada' : `${cuantas} enmiendas presentadas`}.` : 'Se le pueden presentar enmiendas.'}</p>

// El índice: cada artículo abre la carpeta por su hoja, y lleva el papel en el que está: impreso si ya vale, de papeleta si se está votando y sin rellenar si falta por escribir
const Articulado = ({ vota }) => {
  const como = x => vota(x) ? 'voto' : estaPorEscribir(TEXTOS[x.id]) ? 'falta' : 'vale', DICE = { vale: 'En vigor', voto: 'A votación', falta: 'Por escribir' }
  return (
    <div className={css.articulado}>
      <ul>{ARTICULOS.map(x => <li key={x.id} data-como={como(x)}><a href={`#${x.id}`} aria-label={`Artículo ${x.n}, ${x.de}. ${DICE[como(x)]}`}><b>{x.n}</b><span>{x.de}</span></a></li>)}</ul>
      <dl>{Object.entries(DICE).map(([k, dice]) => { const n = ARTICULOS.filter(x => como(x) === k).length; return n > 0 && <div key={k} data-como={k}><dt>{dice}</dt><dd>{n}</dd></div> })}</dl>
    </div>
  )
}

const Preambulo = () => (
  <div className={css.portada}><Documento className={css.preambulo}>
    <p><span className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></span> <span className="libro">del Simcluster, a fin de formar un timeline más perfecto, establecer la justicia en los ratios, afianzar la tranquilidad en producción, proveer a la defensa común contra los hilos de diez consejos, promover el bienestar general de las GPU y asegurar los beneficios del open source para nosotros y para quien haga fork, promulgamos y establecemos esta Constitución para la República del Simcluster.</span></p>
  </Documento></div>
)

// En la guarda, el papel que va pegado a la tapa por dentro, la etiqueta de a quién pertenece el ejemplar
const Guarda = ({ g }) => (
  <div className={css.exlibris}>
    <Escudo /><p className="libro">Este ejemplar pertenece a</p>
    <p className={css.dueno}>{g && <span key={g.a} className="pluma"><Firma a={g.a} tuya /></span>}</p>
  </div>
)

// Los títulos y sus artículos, cada uno en su papel: impreso si ya vale, en papeleta si se está votando y a lápiz si falta por escribir
const Indice = ({ l, vota, resto }) => (
  <div className={css.indice}>
    {!resto && <h2 className="gotica">Índice</h2>}
    {l.map(t => (
      <section key={t.id}>
        <h3 className="libro">{t.nombre}{t.de && `. ${t.de}`}</h3>
        <ul>{t.articulos.map(x => { const falta = estaPorEscribir(TEXTOS[x.id]); return <li key={x.id} className={vota(x) ? css.voto : falta ? `lapiz ${css.falta}` : 'libro'}><a href={`#${x.id}`}><b>{x.n}</b><span>{x.de}</span>{vota(x) ? <em>a votación</em> : falta && <em>por escribir</em>}</a></li> })}</ul>
      </section>
    ))}
    {resto && <ul className={css.suelto}>
      <li className={`lapiz ${css.falta}`}><a href={`#${NUEVO}`}><b>+</b><span>El artículo que falte</span></a></li>
      <li className="libro"><a href="#disposiciones"><b /><span>Disposiciones</span></a></li>
      <li className="libro"><a href="#firmas"><b /><span>Las firmas</span></a></li>
    </ul>}
  </div>
)

const Disposiciones = () => <div className={css.disposiciones}>{DISPOSICIONES.map(([t, d]) => <section key={t}><h2 className="gotica">{t}</h2><p className="libro">{d}</p></section>)}</div>
