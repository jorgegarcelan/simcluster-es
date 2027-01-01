'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FUERA } from '../../lib/comun/embajadas.js'
import { FORMULAS } from '../../lib/comun/jura.js'
import { entraDesde } from '../../lib/comun/vuelta.js'
import { alPanel } from '../comun/alPanel.js'
import { useDatos } from '../comun/Miniaturas.jsx'
import { useBorrador } from '../comun/participa.js'
import { transita } from '../comun/transita.js'
import { Bandera } from '../diseno/Bandera.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import { NOTAS, useLista } from '../portada/useLista.jsx'
import { Entrega } from './Entrega.jsx'
import { Testigos } from './Testigos.jsx'
import { Titulo } from './Titulo.jsx'
import css from './jura.module.css'

// La toma de posesión: una escena por pantalla y, en cada una, una cosa que hacer. Nada pasa solo ni hay un tiempo para contestar
// Lo que se va eligiendo se guarda mientras dure la pestaña, porque a mitad hay que salir a X. Al volver sigue donde estaba: pone la provincia, busca el cargo y, cuando llega, lo jura con lo que se había dicho
export function Jura() {
  const lista = useLista(null), { r, entrando, ocupado, avisos } = lista, d = useDatos(), rutas = useRouter(), ref = useRef(null), vuelve = useRef(false)
  const [guardado, guarda] = useBorrador('jura'), dicho = useMemo(() => { try { return JSON.parse(guardado) ?? {} } catch { return {} } }, [guardado]), di = x => guarda(JSON.stringify({ ...dicho, ...x }))
  // Quien ya dijo dónde vive no lo vuelve a decir aquí: eso se cambia en su página. Quien vive fuera y no dijo el país, sí, porque con él se abre la embajada
  const fija = !!r && !r.sitio && !(r.p === FUERA && !r.e), p = fija ? r.p : dicho.p ?? r?.p, e = fija ? r.e : dicho.e, { formula } = dicho, muda = !!r && !fija && !!p && (r.sitio || p !== r.p || !!e)
  const [pasa, ponPasa] = useState('salon'), escena = entrando || r?.jura ? 'entrega' : pasa === 'entrega' && !r?.j ? 'formula' : pasa, ve = que => transita(() => ponPasa(que))

  useEffect(() => { // sin JavaScript sale abierta tal cual. Con él se abre como lo que es, para que el foco no se vaya detrás
    const v = ref.current; v.close(); v.showModal(); return () => v.close()
  }, [])
  useEffect(() => { ref.current.scrollTop = 0; ref.current.querySelector('#jura')?.focus({ preventScroll: true }) }, [escena])
  useEffect(() => { // ha vuelto de X: se sigue por lo primero que falte
    if (entrando) vuelve.current = true
    else if (vuelve.current) { vuelve.current = false; ponPasa(!r ? 'formula' : !p ? 'testigos' : !formula ? 'formula' : 'entrega') }
  }, [entrando])
  useEffect(() => { if (avisos.sitio?.mal) ponPasa('testigos') }, [avisos.sitio])
  // Lo que falta se va haciendo por su orden, y si algo falla se para ahí
  useEffect(() => {
    if (!r?.j || ocupado || escena === 'salon' || escena === 'testigos') return
    if (muda) { if (!avisos.sitio) lista.situa({ provincia: p, pais: e ?? '' }) }
    else if (r.sitio) return
    else if (!r.k) { if (r.busca && !lista.cabeza) lista.buscaMios() }
    else if (escena === 'entrega' && !r.jura && formula && !avisos.jura) lista.jura(formula)
  })

  // Quien no quiere seguir vuelve a la página en la que estaba. Si ha llegado directamente, a la portada
  const sal = () => r?.jura ? rutas.push('/perfil/despacho') : window.navigation?.canGoBack ? rutas.back() : rutas.push(alPanel(r) ? '/panel' : '/')
  return (
    <main>
      <dialog open className={`noche ${css.jura}`} ref={ref} aria-labelledby="jura" onCancel={x => { x.preventDefault(); sal() }}>
        {escena === 'salon' ? <Salon r={r} sigue={() => ve('testigos')} />
          : escena === 'testigos' ? <Testigos gente={d.panel?.gente} embajadas={d.panel?.embajadas} r={r} p={p} e={e} fija={fija} elige={x => di({ p: x.provincia, e: x.pais })} aviso={avisos.sitio} sigue={() => { if (r?.j && muda) lista.situa({ provincia: p, pais: e ?? '' }); ve(formula && r?.j ? 'entrega' : 'formula') }} />
          : escena === 'formula' ? <Formula r={r} formula={formula} elige={f => di({ formula: f })} aviso={avisos.alta} sigue={() => ve('entrega')} />
          : <Entrega lista={lista} d={d} formula={formula} />}
        <button className={`enlace ${css.salir}`} type="button" onClick={sal}>{r?.jura ? 'Ir a mi despacho' : 'Ahora no'}</button>
      </dialog>
    </main>
  )
}

const tela = (w, h) => w < 700 ? [w * .5 - h * .62, h * .07, h * .94, h * .94 / 1.5] : [w * .06, h * .02, w * .98, w * .98 / 1.5]
function Salon({ r, sigue }) {
  return (
    <section className={css.salon}>
      <Bandera className={css.bandera} caja={tela} />
      <div>
        <Titulo>Toma de posesión</Titulo>
        <p>{r?.k ? `Ya tienes cargo: ${r.k[0]}. Falta jurarlo delante del país, que es cuando te dan la cartera.` : 'Has llegado a un país ficticio que hacemos en X la gente de tech e IA de España. Aquí todo el mundo tiene un cargo, y antes de ejercerlo se jura.'}</p>
        <button className="boton" type="button" onClick={sigue}>Empezar</button>
        <noscript><p>Para jurar hace falta JavaScript. También puedes <a href="/api/x">entrar con X</a> y dejarlo para luego.</p></noscript>
      </div>
    </section>
  )
}

function Formula({ r, formula, elige, aviso, sigue }) {
  return (
    <section className={css.formula}><div className={css.atril}>
      <Escudo hueco="var(--papel-claro)" />
      <Titulo className="gotica">¿Juras o prometes?</Titulo>
      <p className="libro">Por tu conciencia y tu honor, cumplir con las obligaciones del cargo de {r?.k ? <b>{r.k[0]}</b> : <span className={css.blanco}>el que salga de tus tuits</span>}, con lealtad al timeline, y guardar y hacer guardar la Constitución.</p>
      <Tramos nombre="Cómo lo dices" opciones={Object.entries(FORMULAS)} vale={formula} pon={elige} className={css.modos} />
      <p className={css.dicha} aria-live="polite">{formula && <span key={formula}>{FORMULAS[formula]}.</span>}</p>
      <div className={css.entra}>
        {aviso && <p role="alert" className="mal">{aviso.texto}</p>}
        {!formula ? <p>Elige una. Todas valen lo mismo.</p> : r?.j ? <button className="boton" type="button" onClick={sigue}>Recibir la cartera</button> : <><a className="boton" href={entraDesde('/jura')}>Entrar con X</a><p>Para que conste quién lo ha dicho. {NOTAS.alta}</p></>}
      </div>
    </div></section>
  )
}
