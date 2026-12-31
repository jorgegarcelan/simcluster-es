import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { concurso } from '../../lib/comun/concursos.js'
import { domicilio } from '../../lib/comun/embajadas.js'
import { puede, ROLES } from '../../lib/comun/equipo.js'
import { FUNDACION } from '../../lib/comun/panel.js'
import { inclina } from '../comun/inclina.js'
import { Icono } from '../diseno/Icono.jsx'
import { Dnia } from '../portada/Dnia.jsx'
import { Domicilio } from '../portada/Provincias.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Candidatura } from './Concursos.jsx'
import { Titulo, useHaz, useRetira } from './Cosa.jsx'
import { cuandoFue, Hechos } from './Hecho.jsx'
import { Idea } from './Ideas.jsx'
import { Pregunta } from './Pregunta.jsx'
import { enDireccion, filtra, QUIENES, vecinas } from './quienes.js'
import { alMandar, useRenglones } from './useRenglones.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }), junta = new Intl.ListFormat('es')

// Quién es, volver a la lista tal como estaba y pasar a la anterior o a la siguiente de las que salían, que vienen en la dirección
function Arriba({ n, todas, g }) {
  const f = Object.fromEntries(useSearchParams()), q = enDireccion(f), l = filtra(todas, f), i = l.findIndex(g => g.n === n), grupo = f.quienes && QUIENES[f.quienes]?.[0]
  const va = (g, texto) => g && <Link className="boton hueco" href={`/administracion/personas/${g.n}${q}`} prefetch={false}>{texto}<span className="oculto">, @{g.a}</span></Link>, [antes, sigue] = vecinas(l, n)
  return (
    <Cabeza de="pais" titulo={g ? `@${g.a}` : `DNIA ${n}`} dice={g && `DNIA ${g.n}`} antes={<Link className={css.vuelve} href={`/administracion/personas${q}`}><Icono de="vuelve" />Volver a Personas</Link>}>
      {(antes || sigue) && <nav aria-label="Pasar a otra persona"><span>{grupo && `${grupo}: `}{i < 0 ? `${grupo ? 'quedan' : 'Quedan'} ${l.length}` : `${i + 1} de ${l.length}`}</span>{va(antes, 'Anterior')}{va(sigue, 'Siguiente')}</nav>}
    </Cabeza>
  )
}

// Su DNIA encima de la mesa, como lo ve todo el mundo. Cambia con lo que se cambia al lado. Aquí se pasa de una persona a otra, así que a quien no tiene foto guardada no se le busca fuera, que gasta cupo
function Carne({ g }) {
  const lienzo = useRef(null), d = useMemo(() => ({ arroba: g.a, numero: g.n, fecha: +new Date(g.t ?? FUNDACION), cargo: g.k, provincia: g.p, pais: g.e, sellado: g.j, ver: g.ver }), [g])
  return <div className={css.carne}><div {...inclina}><span><Dnia ref={lienzo} d={d} golpe={0} suelta={false} /></span></div><p><Link href={g.ver} prefetch={false}>Ver su DNIA</Link><a href={`https://x.com/${g.a}`}>Ver en X</a></p></div>
}

// Una persona, con todo lo que se sabe de ella y lo que se le puede cambiar. n: el número de su DNIA
export function Ficha({ yo, n, ahora }) {
  const suya = useTrae(`personas?n=${n}`), suyos = useTrae(puede(yo.rol, 'registro') && `registro?sobre=${n}`), lista = useTrae('personas'), [ida, ponIda] = useState(''), aviso = useRef(null), { r } = suya, g = r?.persona
  const pide = () => Promise.all([suya.pide(), suyos.pide(), lista.pide()]), [retiraIdea, avisoIdeas] = useRetira('ideas', pide), [retiraCandidatura, avisoCandidaturas] = useRetira('concursos', pide), [recupera, avisoHechos] = useHaz('administracion/ideas', 'PUT', pide)
  useEffect(() => { if (ida) aviso.current.focus() }, [ida])
  const falta = ida || !g || suya.falla, arriba = <Arriba n={n} todas={lista.r?.personas ?? []} g={falta ? null : g} />
  if (falta) return <>{arriba}<section className={`hoja ${css.papel}`} aria-label="Ficha">{ida ? <p ref={aviso} tabIndex={-1} role="status" className={css.ida}>{ida}</p> : <Estado falla={suya.falla} r={r} pide={suya.pide} nada="No hay nadie con ese número. Puede que se haya ido de la lista." />}</section></>
  const { ideas, candidaturas } = r, hechos = suyos.r?.hechos ?? []
  return <>
    {arriba}
    <div className={css.ficha}><Carne g={g} /><Datos key={g.n} g={g} yo={yo} ideas={ideas.length} candidaturas={candidaturas.length} pide={pide} seFue={ponIda} /></div>
    {avisoCandidaturas}{avisoIdeas}{avisoHechos}
    {(candidaturas.length > 0 || ideas.length > 0 || hechos.length > 0) && <div className={css.tablero}>
      {candidaturas.length > 0 && <section className={`hoja ${css.papel} ${css.todo}`} aria-labelledby="presentado">
        <Titulo id="presentado" icono="concursos">Lo que ha presentado</Titulo>
        <ul className={`${css.cosas} ${css.suyas}`}>{candidaturas.map(x => <Candidatura key={x.id} x={x} abierto={x.abierto} suya tema={concurso(x.concurso).titulo} retira={retiraCandidatura} />)}</ul>
      </section>}
      {ideas.length > 0 && <section className={`hoja ${css.papel} ${css.todo}`} aria-labelledby="propuesto">
        <Titulo id="propuesto" icono="ideas">Lo que ha propuesto</Titulo>
        <ul className={`${css.cosas} ${css.suyas}`}>{ideas.map(i => <Idea key={i.id} i={i} suya retira={retiraIdea} />)}</ul>
      </section>}
      {hechos.length > 0 && <section className={`hoja ${css.papel} ${css.todo}`} aria-labelledby="hecho">
        <Titulo id="hecho" icono="registro">Lo que ha hecho el equipo</Titulo>
        <Hechos l={hechos} cuando={cuandoFue(ahora)} recupera={recupera} />
      </section>}
    </div>}
  </>
}

// Un renglón por dato. Lo que se abre y lo que ha pasado salen en su renglón. seFue: para decir que ya no está en la lista
function Datos({ g, yo, ideas, candidaturas, pide, seFue }) {
  const { abierto, ocupado, cierra, haz: manda, boton, fila } = useRenglones('administracion/personas', pide), cambia = g.toca && puede(yo.rol, 'cambiar'), quita = g.toca && puede(yo.rol, 'quitar')
  const haz = (en, datos, hecho, mas) => manda(en, mas?.seFue ? 'DELETE' : 'PUT', { n: g.n, ...datos }, hecho, mas)
  const guarda = <div><button className="boton">Guardar</button><button className="boton hueco" type="button" onClick={cierra}>Cancelar</button></div>
  const todo = junta.format(['su número', 'su cargo', 'su foto', g.rol && 'su rol', ideas && (ideas === 1 ? 'su idea' : `sus ${ideas} ideas`), candidaturas && (candidaturas === 1 ? 'su candidatura' : `sus ${candidaturas} candidaturas`), 'sus firmas', 'sus votos'].filter(Boolean))
  return (
    <section className={`hoja ${css.papel}`} aria-label="Sus datos">
      <fieldset aria-disabled={ocupado}>
        {fila('cargo', 'Cargo', g.k ? <>{g.k}{g.porque && <span>{g.porque}</span>}</> : <>Sin cargo<span>{g.buscados ? 'Se han buscado sus tuits y no ha salido ninguno.' : 'Todavía no se han buscado sus tuits.'}</span></>, cambia && <>{g.k ? boton('cargo', 'Cambiarlo') : <><button className="boton hueco" type="button" onClick={() => haz('cargo', { busca: true }, 'Ya tiene cargo.', { mientras: 'Buscando sus tuits. Puede tardar un minuto.' }).then(pide)}>{g.buscados ? 'Buscarlos otra vez' : 'Buscar sus tuits'}</button>{boton('cargo', 'Pegar un tuit')}</>}{puede(yo.rol, 'escribirCargo') && boton('mano', 'Escribirlo')}</>, abierto === 'cargo' ? <form onSubmit={alMandar(d => haz('cargo', d, 'Cargo cambiado.', { mientras: 'Leyendo el tuit. Tarda unos segundos.' }))}>
          {g.otras.length > 0 && <><h4>Otras propuestas de sus tuits</h4><ul className={css.propuestas}>{g.otras.map(([k, porque], i) => (
            <li key={k}><p id={`propuesta-${i}`}>{k}<span>{porque}</span></p><button className="boton hueco" type="button" aria-describedby={`propuesta-${i}`} autoFocus={!i} onClick={() => haz('cargo', { propuesta: k }, 'Cargo cambiado.')}>Ponerle este</button></li>
          ))}</ul></>}
          <label htmlFor="enlace">Enlace de un tuit suyo</label><input id="enlace" name="enlace" type="url" placeholder="https://x.com/" autoComplete="off" required autoFocus={!g.otras.length} aria-describedby="nota-enlace" />
          <p id="nota-enlace">El cargo sale de lo que diga el tuit. Lo lee una IA externa y no lo guardamos.{g.k && ' El que lleva ahora se borra.'}</p>
          <div><button className="boton">Sacar un cargo</button><button className="boton hueco" type="button" onClick={cierra}>Cancelar</button></div>
        </form> : abierto === 'mano' && <form onSubmit={alMandar(d => haz('cargo', d, 'Cargo cambiado.'))}>
          <label htmlFor="cargo">Cargo</label><input id="cargo" name="cargo" type="text" autoComplete="off" maxLength={80} required defaultValue={g.k} autoFocus />
          <label htmlFor="porque">Por qué</label><input id="porque" name="porque" type="text" autoComplete="off" maxLength={110} required defaultValue={g.porque} aria-describedby="nota-cargo" />
          <p id="nota-cargo">No sale de sus tuits, y en el registro queda que es a mano. No puede ser el de otra persona. Las otras propuestas que tuviera se borran.</p>{guarda}
        </form>)}
        {fila('provincia', 'Provincia', domicilio(g.p, g.e) ?? 'Sin provincia', cambia && boton('provincia', 'Cambiarla'), abierto === 'provincia' && <form onSubmit={alMandar(d => haz('provincia', d, 'Provincia cambiada.'))}>
          <Domicilio id="provincia" p={g.p} e={g.e} autoComplete="off" autoFocus provincia="Provincia" pais="País, si lo ha dicho" />{guarda}
        </form>)}
        {fila('mapa', 'Mapa', g.m ? 'Sale con su foto y su cargo' : 'No sale', cambia && g.m && boton('mapa', 'Sacar del mapa'), abierto === 'mapa' && <Pregunta si="Sí, sacar" haz={() => haz('mapa', { mapa: false }, 'Ya no sale en el mapa.')} no={cierra}>
          <b>¿Sacar a @{g.a} del mapa?</b> También deja de salir entre quienes firman la Constitución. Para volver a salir tendrá que pedirlo desde su perfil.
        </Pregunta>)}
        {fila('sesiones', 'Sesión', !g.j ? 'No ha entrado con X' : !g.sesiones ? 'Cerrada' : g.sesiones === 1 ? 'Abierta en un navegador' : `Abierta en ${g.sesiones} navegadores`, !g.j ? <Link className="boton hueco" href={`/citaciones?a=${g.a}`}>Citar en X</Link> : cambia && g.sesiones > 0 && boton('sesiones', 'Cerrarla'), abierto === 'sesiones' && <Pregunta si="Sí, cerrarla" haz={() => haz('sesiones', { sesiones: false }, 'Sesión cerrada.')} no={cierra}>
          <b>¿Cerrar la sesión de @{g.a}{g.sesiones > 1 && ` en los ${g.sesiones} navegadores`}?</b> Tendrá que volver a entrar con X.
        </Pregunta>)}
        {(g.rol || puede(yo.rol, 'roles')) && fila('rol', 'Rol', g.rol ? ROLES[g.rol] : 'Ninguno', g.toca && g.cuenta && puede(yo.rol, 'roles') && <Link className="boton hueco" href={`/administracion/equipo?busca=${g.n}`}>Cambiarlo</Link>)}
        {fila('quita', 'Lista', <>{g.t ? `Desde el ${dia.format(new Date(g.t))}` : 'Desde el primer día'}</>, quita && <>{boton('quita', 'Quitar de la lista')}{boton('veta', 'Vetar')}</>,
          abierto === 'quita' ? <Pregunta si="Sí, quitar" haz={() => haz('quita', {}, `Has quitado de la lista a @${g.a}, con todo lo suyo.`, { seFue })} no={cierra}>
            <b>¿Quitar a @{g.a} de la lista?</b> Se borran {todo}. No se puede deshacer. Si vuelve a entrar con X, tendrá otro número.
          </Pregunta> : abierto === 'veta' && <Pregunta si="Sí, vetar" haz={() => haz('quita', { veta: true }, `Has vetado a @${g.a}. Ya no está en la lista y ${g.cuenta ? 'su cuenta de X no puede volver a entrar' : 'no se puede entrar con esa arroba'}.`, { seFue })} no={cierra}>
            <b>¿Vetar a @{g.a}?</b> Se borran {todo}, y no se puede deshacer. {g.cuenta ? 'Su cuenta de X no podrá volver a entrar, aunque cambie de arroba, hasta que se levante el veto.' : 'Como no sabemos cuál es su cuenta de X, se veta la arroba. La primera cuenta que intente entrar con ella se queda fuera, y ya no le servirá cambiarla. Si la cambia antes de intentarlo, sí podrá entrar.'}
          </Pregunta>)}
      </fieldset>
    </section>
  )
}
