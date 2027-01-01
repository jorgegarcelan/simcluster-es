import Link from 'next/link'
import { useState } from 'react'
import { abre, cierra, concurso, enOrden, primera, sePresenta } from '../../lib/comun/concursos.js'
import { puede } from '../../lib/comun/equipo.js'
import { votos } from '../comun/participa.js'
import { Galeria } from '../concursos/Galeria.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Cosa, esta, Filtros, nuevas, Titulo, useRetira } from './Cosa.jsx'
import { Pregunta } from './Pregunta.jsx'
import { alMandar, useRenglones } from './useRenglones.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const DIA = new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid' }) // en sueco, la fecha es AAAA-MM-DD, que es la que entiende el campo
const candidaturas = n => n === 1 ? '1 candidatura' : `${n} candidaturas`

// Todo lo que se ha presentado a cada concurso. Los votos salen contados: quién ha votado qué no lo sabe ni quien lleva la web
export function Concursos({ yo, ahora, nuevo }) {
  const { r, falla, pide } = useTrae('concursos'), [busca, ponBusca] = useState(''), [orden, ponOrden] = useState('votos'), [retira, aviso] = useRetira('concursos', pide)
  return <>
    <Cabeza de="participa" titulo="Concursos" />
    <Filtros busca={busca} pon={ponBusca}><Tramos nombre="Orden" opciones={[['votos', 'Más votadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} /></Filtros>
    {aviso}
    {!r || falla ? <section className={`hoja ${css.papel}`} aria-label="Candidaturas"><Estado falla={falla} r={r} pide={pide} /></section>
      : enOrden(r.concursos).map(de => <Uno key={de.id} yo={yo} ahora={ahora} de={de} pide={pide} busca={busca} orden={orden} esNueva={x => x.n !== yo.n && nuevo.esNuevo(x)} retira={retira} />)}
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
function Uno({ yo, ahora, de, pide, busca, orden, esNueva, retira }) {
  const c = concurso(de.id, [de]), todas = de.candidaturas, gana = !de.abierto && primera(c, todas)?.id, suyos = todas.reduce((s, x) => s + x.votos, 0)
  const l = todas.filter(x => esta(busca, x.a, x.texto, x.porque)), vista = orden === 'votos' ? l : l.toSorted(nuevas)
  return (
    <section className={css.tablero} aria-labelledby={`concurso-${c.id}`}>
      <div className={`hoja ${css.papel} ${css.todo} ${css.concurso}`}>
        <div>
          <Titulo id={`concurso-${c.id}`} icono="concursos">{c.titulo}</Titulo>
          <p>{todas.length > 0 && `${de.abierto ? 'Hay' : 'Hubo'} ${candidaturas(todas.length)} y ${votos(suyos)}. `}<Link href={`/concursos/${c.id}`}>Ver su página</Link></p>
          {!vista.length && <p role="status">{todas.length ? 'No hay ninguna así.' : de.abierto ? 'No se ha presentado nadie todavía.' : 'No se presentó nadie.'}</p>}
        </div>
        <Plazo c={c} de={de} va={primera(c, todas)} lleva={puede(yo.rol, 'concursos')} ahora={ahora} pide={pide} />
      </div>
      {vista.length > 0 && <ul className={css.cosas}>{vista.map(x => <Candidatura key={x.id} x={x} abierto={de.abierto} gana={x.id === gana} nueva={esNueva(x)} retira={retira} />)}</ul>}
    </section>
  )
}

// Cuándo se cierra y qué ha ganado. va: la que va primera o la que ha ganado. lleva: si quien mira lo puede cambiar
function Plazo({ c, de, va, lleva, ahora, pide }) {
  const { abierto, ocupado, cierra: deja, haz, boton, fila } = useRenglones('administracion/concursos', pide), pon = (en, datos, hecho) => haz(en, 'PUT', { id: c.id, ...datos }, hecho)
  const cual = va && `«${va.texto}»${va.a ? `, de @${va.a}` : ''}${va.votos ? `, con ${votos(va.votos)}` : ''}`
  const dia = (
    <form onSubmit={alMandar(d => pon('cierre', d, de.abierto ? 'Fecha cambiada.' : 'Está abierto otra vez.'))}>
      <label htmlFor={`hasta-${c.id}`}>Último día para votar</label><input id={`hasta-${c.id}`} name="hasta" type="date" min={DIA.format(c.espera ? new Date(c.desde) : ahora)} defaultValue={de.abierto ? DIA.format(new Date(c.hasta)) : ''} required autoFocus aria-describedby={`nota-${c.id}`} />
      <p id={`nota-${c.id}`}>Se cierra a las 23:59, hora peninsular.{!de.abierto && ' Hasta entonces se podrá votar, presentarse y retirar candidaturas otra vez.'}{c.gano && ` «${c.gano}» deja de estar apuntada como ganadora.`}</p>
      <div><button className="boton">{de.abierto ? 'Guardar' : 'Volver a abrirlo'}</button><button className="boton hueco" type="button" onClick={deja}>Cancelar</button></div>
    </form>
  )
  return (
    <fieldset aria-disabled={ocupado}>
      {c.espera && fila('empieza', c.aplazado ? 'Aplazado' : 'Empieza', <>{`${c.aplazado ? 'Se vuelve a votar' : 'Se vota desde'} el ${abre(c)}`}{c.aplazado && sePresenta(c) && <span>Mientras tanto se puede presentar y retirar lo propio, pero no votar.</span>}</>)}
      {fila('cierre', 'Cierre', de.abierto ? `El ${cierra(c)}, a las 23:59` : `Se cerró el ${cierra(c)}`, lleva && (de.abierto ? <>{boton('fecha', 'Cambiar la fecha')}{!c.espera && boton('ya', 'Cerrarlo ahora')}</> : boton('fecha', 'Volver a abrirlo')),
        abierto === 'fecha' ? dia : abierto === 'ya' && <Pregunta si="Sí, cerrarlo" haz={() => pon('cierre', { cierra: true }, 'Concurso cerrado.')} no={deja}>
          <b>¿Cerrar ahora el concurso?</b> Nadie más podrá presentarse, votar ni retirar su candidatura, y la web dirá {cual ? `que ha ganado ${cual}` : 'que se cerró sin votos'}. Se puede volver a abrir.
        </Pregunta>)}
      {!de.abierto && fila('ganador', 'Ha ganado', <>{cual ?? 'Nadie: se cerró sin votos'}{va && lleva && <span>{c.gano ? 'Está apuntada: ya no cambia, aunque se vaya gente de la lista.' : 'Sin apuntar. Quien se va de la lista se lleva su voto, así que todavía puede cambiar.'}</span>}</>,
        lleva && va && (c.gano ? <button className="boton hueco" type="button" onClick={() => pon('ganador', { gana: null }, 'Ya no está apuntada.')}>Quitar lo apuntado</button> : <button className="boton" type="button" onClick={() => pon('ganador', { gana: va.id }, 'Apuntada como ganadora.')}>Apuntarla</button>))}
    </fieldset>
  )
}
