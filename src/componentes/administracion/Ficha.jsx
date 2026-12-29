import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { concurso } from '../../lib/comun/concursos.js'
import { puede, ROLES } from '../../lib/comun/equipo.js'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { fallo, manda } from '../comun/participa.js'
import { Retrato } from '../comun/Retrato.jsx'
import { Provincias } from '../portada/Provincias.jsx'
import { Candidatura } from './Concursos.jsx'
import { useRetira } from './Cosa.jsx'
import { cuandoFue, Hechos } from './Hecho.jsx'
import { Idea } from './Ideas.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }), junta = new Intl.ListFormat('es')

// Una persona, con todo lo que se sabe de ella y lo que se le puede cambiar. n: el número de su DNIA
export function Ficha({ yo, n, ahora }) {
  const suya = useTrae(`personas?n=${n}`), suyos = useTrae(`registro?sobre=${n}`), [ida, ponIda] = useState(''), aviso = useRef(null), { r } = suya, g = r?.persona
  const pide = () => Promise.all([suya.pide(), suyos.pide()]), [retiraIdea, avisoIdeas] = useRetira('ideas', pide), [retiraCandidatura, avisoCandidaturas] = useRetira('concursos', pide)
  useEffect(() => { if (ida) aviso.current.focus() }, [ida])
  const vuelve = <p className={css.vuelve}><Link href="/administracion/personas">Volver a Personas</Link></p>
  if (ida || !g || suya.falla) return <>{vuelve}<h1>DNIA {n}</h1><section className={`hoja ${css.papel}`} aria-label="Ficha">{ida ? <p ref={aviso} tabIndex={-1} role="status" className={css.ida}>{ida}</p> : <Estado falla={suya.falla} r={r} pide={suya.pide} nada="No hay nadie con ese número. Puede que se haya ido de la lista." />}</section></>
  const { ideas, candidaturas } = r, hechos = suyos.r?.hechos ?? []
  return <>
    {vuelve}
    <h1>@{g.a}</h1>
    <Datos key={g.n} g={g} yo={yo} ideas={ideas.length} candidaturas={candidaturas.length} pide={pide} seFue={ponIda} />
    {avisoCandidaturas}
    {candidaturas.length > 0 && <section className={`hoja ${css.papel}`} aria-labelledby="presentado">
      <h2 id="presentado">Lo que ha presentado</h2>
      <ul className={`${css.cosas} ${css.suyas}`}>{candidaturas.map(x => <Candidatura key={x.id} x={x} abierto={x.abierto} suya tema={concurso(x.concurso).titulo} retira={retiraCandidatura} />)}</ul>
    </section>}
    {avisoIdeas}
    {ideas.length > 0 && <section className={`hoja ${css.papel}`} aria-labelledby="propuesto">
      <h2 id="propuesto">Lo que ha propuesto</h2>
      <ul className={`${css.cosas} ${css.suyas}`}>{ideas.map(i => <Idea key={i.id} i={i} suya retira={retiraIdea} />)}</ul>
    </section>}
    {hechos.length > 0 && <section className={`hoja ${css.papel}`} aria-labelledby="hecho">
      <h2 id="hecho">{puede(yo.rol, 'registro') ? 'Lo que ha hecho el equipo' : 'Lo que has hecho tú'}</h2>
      <Hechos l={hechos} cuando={cuandoFue(ahora)} />
    </section>}
  </>
}

// Un renglón por dato. Lo que se abre y lo que ha pasado salen en su renglón. seFue: para decir que ya no está en la lista
function Datos({ g, yo, ideas, candidaturas, pide, seFue }) {
  const [abierto, ponAbierto] = useState(''), [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState({}), aviso = useRef(null), cambia = g.toca && puede(yo.rol, 'cambiar'), quita = g.toca && puede(yo.rol, 'quitar')
  useEffect(() => { if (dice.texto) aviso.current?.focus({ preventScroll: true }) }, [dice])
  const cierra = () => { const id = `abre-${abierto}`; flushSync(() => ponAbierto('')); document.getElementById(id)?.focus() }
  const haz = async (en, datos, hecho, metodo = 'PUT', mientras) => {
    if (ocupado) return; ponOcupado(true); ponDice(mientras ? { en, texto: mientras } : {}); const [ok, r] = await manda('administracion/personas', metodo, { n: g.n, ...datos }); ponOcupado(false)
    if (!ok) return ponDice({ en, texto: fallo(r) }); if (metodo === 'DELETE') return seFue(hecho); ponAbierto(''); ponDice({ en, texto: hecho }); pide()
  }
  const alMandar = f => e => { e.preventDefault(); f(Object.fromEntries(new FormData(e.currentTarget))) }
  const boton = (id, texto) => <button id={`abre-${id}`} className="boton hueco" type="button" onClick={() => { ponDice({}); ponAbierto(id) }}>{texto}</button>
  const fila = (id, titulo, texto, botones, dentro) => (
    <div className={css.dato}>
      <h3>{titulo}</h3><p>{texto}</p>{!dentro && botones && <div>{botones}</div>}{dentro}
      {dice.en === id && <p ref={aviso} tabIndex={-1} role="status" className={css.dice}>{dice.texto}</p>}
    </div>
  )
  const guarda = <div><button className="boton">Guardar</button><button className="boton hueco" type="button" onClick={cierra}>Cancelar</button></div>
  const todo = junta.format(['su número', 'su cargo', 'su foto', g.rol && 'su rol', ideas && (ideas === 1 ? 'su idea' : `sus ${ideas} ideas`), candidaturas && (candidaturas === 1 ? 'su candidatura' : `sus ${candidaturas} candidaturas`), 'sus firmas', 'sus votos'].filter(Boolean))
  return (
    <section className={`hoja ${css.papel}`} aria-label="Sus datos">
      <fieldset aria-disabled={ocupado}>
        <div className={css.carne}>
          <Retrato de={g} width="80" height="100" />
          <p><b>DNIA {g.n}</b><span><Link href={g.ver} prefetch={false}>Ver su DNIA</Link><a href={`https://x.com/${g.a}`}>Ver en X</a></span></p>
        </div>
        {fila('cargo', 'Cargo', <>{g.k ?? 'Sin cargo'}{g.porque && <span>{g.porque}</span>}</>, cambia && <>{boton('cargo', 'Cambiarlo')}{puede(yo.rol, 'escribirCargo') && boton('mano', 'Escribirlo')}</>, abierto === 'cargo' ? <form onSubmit={alMandar(d => haz('cargo', d, 'Cargo cambiado.', 'PUT', 'Leyendo el tuit. Tarda unos segundos.'))}>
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
        {fila('provincia', 'Provincia', g.p ? PROVINCIAS[g.p][0] : 'Sin provincia', cambia && boton('provincia', 'Cambiarla'), abierto === 'provincia' && <form onSubmit={alMandar(d => haz('provincia', d, 'Provincia cambiada.'))}>
          <label htmlFor="provincia">Provincia</label><Provincias id="provincia" autoComplete="off" defaultValue={g.p ?? ''} autoFocus />{guarda}
        </form>)}
        {fila('mapa', 'Mapa', g.m ? 'Sale con su foto y su cargo' : 'No sale', cambia && g.m && boton('mapa', 'Sacar del mapa'), abierto === 'mapa' && <Pregunta si="Sí, sacar" haz={() => haz('mapa', { mapa: false }, 'Ya no sale en el mapa.')} no={cierra}>
          <b>¿Sacar a @{g.a} del mapa?</b> También deja de salir entre quienes firman la Constitución. Para volver a salir tendrá que pedirlo desde su perfil.
        </Pregunta>)}
        {fila('sesiones', 'Sesión', !g.j ? 'No ha entrado con X' : !g.sesiones ? 'Cerrada' : g.sesiones === 1 ? 'Abierta en un navegador' : `Abierta en ${g.sesiones} navegadores`, cambia && g.sesiones > 0 && boton('sesiones', 'Cerrarla'), abierto === 'sesiones' && <Pregunta si="Sí, cerrarla" haz={() => haz('sesiones', { sesiones: false }, 'Sesión cerrada.')} no={cierra}>
          <b>¿Cerrar la sesión de @{g.a}{g.sesiones > 1 && ` en los ${g.sesiones} navegadores`}?</b> Tendrá que volver a entrar con X.
        </Pregunta>)}
        {(g.rol || puede(yo.rol, 'roles')) && fila('rol', 'Rol', g.rol ? ROLES[g.rol] : 'Ninguno', g.toca && g.cuenta && puede(yo.rol, 'roles') && <Link className="boton hueco" href={`/administracion/equipo?busca=${g.n}`}>Cambiarlo</Link>)}
        {fila('quita', 'Lista', <>{g.t ? `Desde el ${dia.format(new Date(g.t))}` : 'Desde el primer día'}</>, quita && <>{boton('quita', 'Quitar de la lista')}{boton('veta', 'Vetar')}</>,
          abierto === 'quita' ? <Pregunta si="Sí, quitar" haz={() => haz('quita', {}, `Has quitado de la lista a @${g.a}, con todo lo suyo.`, 'DELETE')} no={cierra}>
            <b>¿Quitar a @{g.a} de la lista?</b> Se borran {todo}. No se puede deshacer. Si vuelve a entrar con X, tendrá otro número.
          </Pregunta> : abierto === 'veta' && <Pregunta si="Sí, vetar" haz={() => haz('quita', { veta: true }, `Has vetado a @${g.a}. Ya no está en la lista y ${g.cuenta ? 'su cuenta de X no puede volver a entrar' : 'no se puede entrar con esa arroba'}.`, 'DELETE')} no={cierra}>
            <b>¿Vetar a @{g.a}?</b> Se borran {todo}, y no se puede deshacer. {g.cuenta ? 'Su cuenta de X no podrá volver a entrar, aunque cambie de arroba, hasta que se levante el veto.' : 'Como no sabemos cuál es su cuenta de X, se veta la arroba. La primera cuenta que intente entrar con ella se queda fuera, y ya no le servirá cambiarla. Si la cambia antes de intentarlo, sí podrá entrar.'}
          </Pregunta>)}
      </fieldset>
    </section>
  )
}

// Lo que se pregunta antes de hacer algo que no se puede deshacer desde aquí. El segundo clic de un doble clic no cuenta
function Pregunta({ si, haz, no, children }) {
  const texto = useRef(null), desde = useRef(0)
  useEffect(() => { desde.current = performance.now(); texto.current.focus({ preventScroll: true }) }, [])
  return <div className={css.seguro}><p ref={texto} tabIndex={-1}>{children}</p><button className="boton hueco" type="button" onClick={() => performance.now() - desde.current > 600 && haz()}>{si}</button><button className="boton hueco" type="button" onClick={no}>No</button></div>
}
