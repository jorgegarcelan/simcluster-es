import { useState } from 'react'
import { esPeticion } from '../../lib/comun/concursos.js'
import { aQueVa } from '../../lib/comun/constitucion.js'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Cosa, esta, Filtros, nuevas, useRetira } from './Cosa.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const VER = { '': () => true, ideas: i => !i.articulo, concursos: esPeticion, enmiendas: i => !!i.articulo }

export const Idea = ({ i, retira, ...mas }) => (
  <Cosa x={i} tema={i.articulo ? aQueVa(i.articulo) : ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA} n={i.firmas} apoyos={i.firmas === 1 ? 'firma' : 'firmas'} si={i.firmas ? `Sí, con ${i.firmas === 1 ? 'su firma' : `sus ${i.firmas} firmas`}` : 'Sí, retirarla'} {...mas}
    retira={i.mia || i.modera ? i => retira(i, `Has retirado una ${i.articulo ? 'enmienda' : 'idea'} de @${i.a}.`) : null}>
    <p className="libro">{i.texto}</p>
  </Cosa>
)

// Lo que propone la gente. Primero lo más nuevo, que es lo que falta por mirar
export function Ideas({ yo, nuevo }) {
  const { r, falla, pide } = useTrae('ideas'), [busca, ponBusca] = useState(''), [ver, ponVer] = useState(''), [orden, ponOrden] = useState('nuevas'), [retira, aviso] = useRetira('ideas', pide)
  const l = (r?.ideas ?? []).filter(i => VER[ver](i) && esta(busca, i.a, i.texto)).sort((x, y) => orden === 'firmas' && y.firmas - x.firmas || nuevas(x, y))
  return <>
    <Cabeza de="participa" titulo="Ideas y enmiendas" />
    <Filtros busca={busca} pon={ponBusca}>
      <Tramos nombre="Qué se ve" opciones={[['', 'Todo'], ['ideas', 'Ideas'], ['concursos', 'Concursos que se piden'], ['enmiendas', 'Enmiendas']]} vale={ver} pon={ponVer} />
      <Tramos nombre="Orden" opciones={[['nuevas', 'Más nuevas'], ['firmas', 'Más firmadas']]} vale={orden} pon={ponOrden} />
    </Filtros>
    {aviso}
    <section aria-label="Lo que se ha propuesto">
      {!l.length || falla ? <div className={`hoja ${css.papel}`}><Estado falla={falla} r={r} pide={pide} nada={r?.ideas.length ? 'No hay nada así.' : 'Nadie ha propuesto nada todavía.'} /></div> : <ul className={`${css.cosas} ${css.tablero}`}>{l.map(i => <Idea key={i.id} i={i} nueva={i.n !== yo.n && nuevo.esNuevo(i)} retira={retira} />)}</ul>}
    </section>
  </>
}
