import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { DA, puede, ROLES } from '../../lib/comun/equipo.js'
import { fallo, manda, trae } from '../comun/participa.js'
import { Retrato } from '../comun/Retrato.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })

// Quién lleva la web. Lo ve todo el equipo, y solo el superadmin da y quita roles
export function Equipo({ yo }) {
  const { r, falla, pide } = useTrae('equipo'), [ocupado, ponOcupado] = useState(false), [dice, ponDice] = useState(''), da = puede(yo.rol, 'roles'), aviso = useRef(null), ultimo = useRef(-600)
  // Al cambiar el rol, el botón que se ha pulsado desaparece y otro ocupa su sitio. El foco va al aviso, y el segundo clic de un doble clic no cuenta: haría admin a quien se quería hacer moderador/a
  useEffect(() => { if (dice) aviso.current.focus({ preventScroll: true }) }, [dice])
  const pon = async (g, rol) => {
    if (ocupado || performance.now() - ultimo.current < 600) return; ultimo.current = performance.now(); ponOcupado(true); ponDice(''); const [ok, q] = await manda('administracion/equipo', 'PUT', { n: g.n, rol }); ponOcupado(false)
    if (!ok) return ponDice(fallo(q)); ponDice(rol ? `@${g.a} ya es ${ROLES[rol].toLowerCase()}.` : `@${g.a} ya no tiene ningún rol.`); pide()
  }
  const persona = g => <Persona key={g.n} g={g} pon={da && g.n !== yo.n ? pon : null} />
  return <>
    <h1>Equipo</h1>
    <fieldset aria-disabled={ocupado}>
      {da && <><Busca equipo={r} persona={persona} /><p ref={aviso} tabIndex={-1} role="status" className={css.aviso}>{dice}</p></>}
      <section className={`hoja ${css.papel}`} aria-labelledby="quienes">
        <h2 id="quienes">Quién lleva la web</h2>
        {!r || falla ? <Estado falla={falla} r={r} pide={pide} /> : <ul className={css.gente}>{r.equipo.map(persona)}</ul>}
      </section>
    </fieldset>
  </>
}

// Desde la ficha de alguien se llega con su número puesto. equipo: cuando cambia, se busca otra vez, para que los botones digan lo que hay
function Busca({ equipo, persona }) {
  const [texto, ponTexto] = useState(useSearchParams().get('busca') ?? ''), [l, ponL] = useState(null), t = texto.trim()
  useEffect(() => {
    if (!t) return ponL(null)
    let vale = true; const espera = setTimeout(() => trae(`administracion/equipo?busca=${encodeURIComponent(t)}`).then(r => { if (vale) ponL(r.gente) }, () => { if (vale) ponL(false) }), 250)
    return () => { vale = false; clearTimeout(espera) }
  }, [t, equipo])
  return (
    <section className={`hoja ${css.papel}`} aria-labelledby="dar">
      <h2 id="dar">Dar un rol</h2>
      <p>Quien modera retira ideas, enmiendas y candidaturas. Un admin, además, cambia los datos de las personas, las quita o las veta, y ve todo el registro.</p>
      <label htmlFor="a-quien">Arroba o número del DNIA</label>
      <input id="a-quien" type="text" enterKeyHint="search" autoComplete="off" autoCapitalize="none" spellCheck={false} value={texto} onChange={e => ponTexto(e.target.value)} />
      <p role="status" className={css.dice}>{l === false ? 'No se ha podido buscar. Prueba otra vez.' : l && !l.length ? 'No hay nadie así en la lista.' : ''}</p>
      {l?.length > 0 && <ul className={css.gente}>{l.map(persona)}</ul>}
    </section>
  )
}

// pon: para cambiarle el rol, si se puede
function Persona({ g, pon }) {
  return (
    <li>
      <Retrato de={g} width="40" height="50" loading="lazy" />
      <p><Link href={`/administracion/personas/${g.n}`} prefetch={false}>@{g.a}</Link>{g.k ?? `Número ${g.n}`}</p>
      <p>{g.rol ? <><b>{ROLES[g.rol]}</b>{g.desde && `desde el ${dia.format(new Date(g.desde))}`}</> : g.cuenta ? 'Sin rol' : 'Tiene que entrar con X antes de tener un rol'}</p>
      {pon && g.cuenta && <div>
        {DA.filter(r => r !== g.rol).map(r => <button key={r} className="boton hueco" type="button" onClick={() => pon(g, r)}>Hacer {ROLES[r].toLowerCase()}<span className="oculto"> a @{g.a}</span></button>)}
        {g.rol && <button className="enlace" type="button" onClick={() => pon(g, null)}>Quitar el rol<span className="oculto"> a @{g.a}</span></button>}
      </div>}
    </li>
  )
}
