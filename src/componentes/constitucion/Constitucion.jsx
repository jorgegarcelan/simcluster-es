'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { trae, useParticipa } from '../comun/participa.js'
import { mismaArroba } from '../comun/sesion.js'
import { Documento } from '../diseno/Documento.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Titular } from '../diseno/Titular.jsx'
import { ANEXOS } from './anexos.jsx'
import { Articulo, Hueco } from './Articulo.jsx'
import { ARTICULOS } from './articulos.jsx'
import { Carpeta } from './Carpeta.jsx'
import { Fe, HojaDeFirmas } from './Firmantes.jsx'
import { reparte } from './reparte.js'
import css from './constitucion.module.css'

const idDe = x => x.concurso ?? `articulo-${x.n.toLowerCase()}`

export function Constitucion() {
  const { g, todo, falla } = useParticipa('concursos'), [gente, ponGente] = useState(null), [sinGente, ponSinGente] = useState(false), [ideas, ponIdeas] = useState(null)
  useEffect(() => { trae('mapa').then(r => ponGente(r.gente), () => ponSinGente(true)); trae('ideas').then(r => ponIdeas(r.ideas), () => {}) }, [])

  // Un artículo que estaba en concurso ya vale cuando se cierra y alguien ha ganado
  const vota = x => x.concurso && todo?.concursos.find(c => c.id === x.concurso)?.abierto !== false
  const sinCerrar = ARTICULOS.filter(x => vota(x) || x.falta).length
  const firman = gente?.filter(x => x.j), firmo = !!g?.j && g.m !== false, otras = firman?.filter(x => !mismaArroba(x.a, g?.a)) ?? [], hojas = reparte(otras), datos = { g, todo, gente, ideas }

  const pliegos = [
    { id: 'preambulo', pestana: <Escudo />, nombre: 'Preámbulo', papel: 'portada', texto: <Preambulo />, anexo: <Indice vota={vota} /> },
    ...ARTICULOS.map(x => {
      const Anexo = ANEXOS[x.anexo]
      return {
        id: idDe(x), suyo: !!x.concurso, pestana: x.n, nombre: `Artículo ${x.n}, ${x.de[0].toLowerCase()}${x.de.slice(1)}`, papel: vota(x) ? 'voto' : x.falta ? 'borrador' : 'oficial',
        texto: <div className={css.articulo}>{x.concurso ? <Hueco x={x} todo={todo} falla={falla} /> : <Articulo x={x} />}</div>, anexo: <div className={css.anexo}><Anexo {...datos} /></div>,
      }
    }),
    { id: 'firmas', pestana: <Lacre />, nombre: 'Las firmas', papel: 'oficial', alReves: true, anexo: <Fe g={g} cuantas={firman && otras.length + firmo} falla={sinGente} />, texto: <HojaDeFirmas l={hojas[0]} /> },
    ...Array.from({ length: Math.ceil(Math.max(0, hojas.length - 1) / 2) }, (_, i) => ({ id: `firmas-${i + 2}`, nombre: 'Más firmas', papel: 'oficial', alReves: true, anexo: <HojaDeFirmas l={hojas[i * 2 + 1]} />, texto: <HojaDeFirmas l={hojas[i * 2 + 2]} /> })),
  ]
  return (
    <main className={`mesa ${css.pagina}`}>
      <Titular pisado>Constitución</Titular>
      <Carpeta pliegos={pliegos} tapa={<Etiqueta sinCerrar={sinCerrar} />} />
    </main>
  )
}

const Etiqueta = ({ sinCerrar }) => <span className={css.etiqueta}><span className="gotica">Constitución</span><span className="libro">de la República del Simcluster</span><span className="lapiz">{sinCerrar ? `faltan ${sinCerrar}` : 'completa'}</span></span>

const Preambulo = () => (
  <div className={css.portada}><Documento className={css.preambulo}>
    <p><span className="gotica"><span className="pluma">Nosotros, la&nbsp;gente</span></span> <span className="libro">del Simcluster, a fin de formar un timeline más perfecto, establecer la justicia en los ratios, afianzar la tranquilidad en producción, proveer a la defensa común contra los hilos de diez consejos, promover el bienestar general de las GPU y asegurar los beneficios del open source para nosotros y para quien haga fork, promulgamos y establecemos esta Constitución para la República del Simcluster.</span></p>
  </Documento></div>
)

// Por dentro de la tapa, el índice, con cada artículo en su papel: impreso si ya vale, en papeleta si se está votando y a lápiz si falta por escribir
const Indice = ({ vota }) => (
  <div className={css.guarda}>
    <p className="libro">Va en una carpeta de anillas porque todavía se le añaden hojas.</p>
    <ol>{ARTICULOS.map(x => <li key={x.n} className={vota(x) ? css.voto : x.falta ? `lapiz ${css.falta}` : 'libro'}><a href={`#${idDe(x)}`}><b>{x.n}</b><span>{x.de}</span>{vota(x) ? <em>a votación</em> : x.falta && <em>por escribir</em>}</a></li>)}<li className="libro"><a href="#firmas"><b /><span>Las firmas</span></a></li></ol>
  </div>
)
