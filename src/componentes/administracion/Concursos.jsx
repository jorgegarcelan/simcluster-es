import Link from 'next/link'
import { useState } from 'react'
import { cierra, concurso, primera } from '../../lib/comun/concursos.js'
import { votos } from '../comun/participa.js'
import { Galeria } from '../concursos/Galeria.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { Cosa, esta, Filtros, nuevas, useRetira } from './Cosa.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const candidaturas = n => n === 1 ? '1 candidatura' : `${n} candidaturas`

// Todo lo que se ha presentado a cada concurso. Los votos salen contados: quién ha votado qué no lo sabe ni quien lleva la web
export function Concursos() {
  const { r, falla, pide } = useTrae('concursos'), [busca, ponBusca] = useState(''), [orden, ponOrden] = useState('votos'), [retira, aviso] = useRetira('concursos', pide)
  return <>
    <h1>Concursos</h1>
    <Filtros busca={busca} pon={ponBusca}><Tramos nombre="Orden" opciones={[['votos', 'Más votadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} /></Filtros>
    {aviso}
    {!r || falla ? <section className={`hoja ${css.papel}`} aria-label="Candidaturas"><Estado falla={falla} r={r} pide={pide} /></section>
      : r.concursos.map(de => <Uno key={de.id} de={de} busca={busca} orden={orden} retira={retira} />)}
  </>
}

// abierto: si lo está su concurso. gana: si lo ha ganado. mas: lo de Cosa
export const Candidatura = ({ x, abierto, gana, retira, ...mas }) => (
  <Cosa x={x} n={x.votos} apoyos={x.votos === 1 ? 'voto' : 'votos'} si={x.votos ? `Sí, con ${x.votos === 1 ? 'su voto' : `sus ${x.votos} votos`}` : 'Sí, retirarla'} {...mas}
    retira={x.modera || x.mia && abierto ? x => retira(x, `Has retirado «${x.texto}», de @${x.a}.`) : null}>
    <h3>{x.texto}</h3>
    {gana && <p><b>Ha ganado</b></p>}
    {x.porque && <p className="libro">{x.porque}</p>}
    {x.imagenes && <Galeria x={x} />}
  </Cosa>
)

// de: el concurso, con sus candidaturas por votos
function Uno({ de, busca, orden, retira }) {
  const c = concurso(de.id), todas = de.candidaturas, gana = !de.abierto && primera(c, todas)?.id, suyos = todas.reduce((s, x) => s + x.votos, 0)
  const l = todas.filter(x => esta(busca, x.a, x.texto, x.porque)), vista = orden === 'votos' ? l : l.toSorted(nuevas)
  return (
    <section className={`hoja ${css.papel}`} aria-labelledby={`concurso-${c.id}`}>
      <h2 id={`concurso-${c.id}`}>{c.titulo}</h2>
      <p>{de.abierto ? 'Se cierra' : 'Se cerró'} el {cierra(c)}. {todas.length > 0 && `${de.abierto ? 'Hay' : 'Hubo'} ${candidaturas(todas.length)} y ${votos(suyos)}. `}<Link href={`/concursos/${c.id}`}>Ver su página</Link></p>
      {vista.length > 0 ? <ul className={css.cosas}>{vista.map(x => <Candidatura key={x.id} x={x} abierto={de.abierto} gana={x.id === gana} retira={retira} />)}</ul> : <p role="status">{todas.length ? 'No hay ninguna así.' : de.abierto ? 'No se ha presentado nadie todavía.' : 'No se presentó nadie.'}</p>}
    </section>
  )
}
