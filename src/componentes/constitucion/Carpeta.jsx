'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { quieto } from '../comun/sesion.js'
import { Documento } from '../diseno/Documento.jsx'
import { Piel } from '../diseno/Piel.jsx'
import { Aguas, Cuero, Filtros, Lomo } from './Encuadernado.jsx'
import { hierros } from './hierros.js'
import { hojaQueVuela } from './hojaQueVuela.js'
import css from './carpeta.module.css'

const TAPA = { hierros, letras: ['--letra-gotica', '--letra-libro'], surco: 1 }
const deDos = () => matchMedia('(min-width:1000px)').matches // si caben las dos páginas. El CSS usa el mismo ancho
const seToca = e => !!e.target.closest('a,button,input,select,textarea,label')
const sale = q => 1 - (1 - q) ** 3, va = q => q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2

// Una carpeta de anillas encuadernada en piel. Se pasa con las pestañas, con los botones, con las flechas del teclado o arrastrando la hoja
// pliegos: [{ id, pestana, nombre, papel, texto, anexo }]: texto va en la página de la derecha y anexo, en la de la izquierda; en el móvil, uno debajo de otro. alReves: se lee antes la izquierda. pestana: lo que pone en la suya, y titulo, cómo se llama; si no tiene, va con la de antes. pie: lo que pone al pie de la hoja. guarda: su cara izquierda es la tapa por dentro. enX: con lo que se cuenta en X
// alAbrir: lo que se dice al lado mientras está cerrada. atajos: enlaces a sus hojas, debajo del botón de abrirla. llega: el pliego por el que se abre, si lo dice la dirección de la página
// Sin JavaScript, al imprimirla o si se pide, sale seguida, como un documento
export function Carpeta({ pliegos, alAbrir, atajos, llega }) {
  const [i, ponI] = useState(0), [abierta, ponAbierta] = useState(null), [giro, ponGiro] = useState(null), [seguida, ponSeguida] = useState(false)
  // abierta: null hasta que el navegador se pone en marcha. Sin JavaScript no hay carpeta que abrir
  const libro = useRef(null), hueco = useRef(null), vuela = useRef(null), mano = useRef(null), aqui = useRef(0), indice = useRef(null), abre = useRef(null), alante = useRef(null), marco = useRef(null); aqui.current = i
  const nodo = k => libro.current.querySelector(`[data-pliego="${k}"]`), fin = pliegos.length - 1

  const pon = si => { flushSync(() => ponAbierta(si)); (si ? alante : abre).current?.focus({ preventScroll: true }) } // el botón que se ha pulsado desaparece, y el foco va al que toca

  // ---------- Pasar la hoja. giro: { a, b, s, suelta }: entre qué pliegos está, hacia dónde va y si la lleva la mano
  const anima = (hasta, luego, curva = va, base = 260, largo = 640) => {
    const v = vuela.current; if (!v) return; cancelAnimationFrame(v.turno); const de = v.t, dura = base + largo * Math.abs(hasta - de); let t0
    const paso = t => { t0 ??= t; const q = Math.min(1, (t - t0) / dura), antes = v.t; v.t = de + (hasta - de) * curva(q); v.hoja.gira(v.t); if ((antes < .3) !== (v.t < .3)) v.hoja.calca(); if (q < 1) v.turno = requestAnimationFrame(paso); else luego?.() }
    v.turno = requestAnimationFrame(paso)
  }
  const recoge = () => { const v = vuela.current; if (v) { cancelAnimationFrame(v.turno); v.hoja.quita(); vuela.current = null } ponGiro(null) }
  const sube = () => { const y = libro.current?.getBoundingClientRect().top, tapa = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 8; if (y < tapa - 12) scrollTo({ top: scrollY + y - tapa, behavior: quieto() ? 'instant' : 'smooth' }) } // en el móvil las hojas son más largas que la pantalla, y la nueva se lee desde arriba
  // Un atajo la abre ya por su hoja
  const salta = e => { const a = e.target.closest('a[href^="#"]'), k = a ? pliegos.findIndex(p => p.id === a.hash.slice(1)) : -1; if (k < 0 || e.metaKey || e.ctrlKey) return; e.preventDefault(); ponI(k); pon(true); sube() }
  const pasa = useCallback(j => {
    if (j < 0) return pon(false); ponAbierta(true); if (j > fin || j === aqui.current) return
    recoge(); sube(); const k = aqui.current; if (!quieto() && libro.current) ponGiro({ a: Math.min(j, k), b: Math.max(j, k), s: Math.sign(j - k) })
    ponI(j)
  }, [fin])
  useLayoutEffect(() => {
    if (!giro || vuela.current) return
    const { a, b, s, mano: coge } = giro, dos = deDos(), cara = (k, lado) => nodo(k).querySelector(`[data-cara=${lado}]`)
    const pestanas = dos ? [...indice.current.children].filter(e => +e.dataset.va >= a && +e.dataset.va < b) : []
    const hoja = hojaQueVuela(hueco.current, { frente: dos ? cara(a, 'derecha') : nodo(a), dorso: dos ? cara(b, 'izquierda') : null, s, tiras: dos ? 12 : 8, pestanas })
    vuela.current = { hoja, t: s > 0 ? 0 : 1 }; hoja.gira(vuela.current.t); if (!coge) anima(s > 0 ? 1 : 0, recoge)
  }, [giro])
  useEffect(() => () => cancelAnimationFrame(vuela.current?.turno), [])

  // ---------- Con la mano. Con el ratón se coge del borde, para poder seleccionar el texto; con el dedo, de cualquier sitio
  const W = () => libro.current.clientWidth / (deDos() ? 2 : 1), eje = () => { const r = libro.current.getBoundingClientRect(); return deDos() ? r.left + r.width / 2 : r.left }
  const borde = e => { if (seToca(e) || !deDos()) return 0; const x = (e.clientX - eje()) / W(); return x > .82 && i < fin ? 1 : x < -.82 && i > 0 ? -1 : 0 }
  const coge = s => { const j = i + s; if (j < 0 || j > fin || quieto()) return false; recoge(); flushSync(() => ponGiro({ a: Math.min(i, j), b: Math.max(i, j), s, mano: true })); return true } // la hoja tiene que estar ya montada cuando llegue el siguiente movimiento
  const deja = () => { const { s } = giro, vuelve = s > 0 ? 0 : 1; anima(vuelve, recoge, sale, 160, 500) }
  const baja = e => { if (e.button || !abierta || e.target.closest('nav')) return; const s = e.pointerType === 'mouse' ? borde(e) : 0; if (e.pointerType === 'mouse' ? !s : seToca(e) && e.target.closest('input,select,textarea')) return; if (s) e.preventDefault(); mano.current = { x: e.clientX, y: e.clientY, s, id: e.pointerId, t: e.timeStamp, x1: e.clientX, v: 0 } }
  const mueve = e => {
    const m = mano.current
    if (!m) { // al acercarse al borde, la hoja se levanta un poco
      if (e.pointerType !== 'mouse' || !abierta || giro && !giro.mano || vuela.current?.va) return
      const s = borde(e); if (s === (giro?.s ?? 0)) return
      if (giro) return deja(); if (coge(s)) anima(s > 0 ? .18 : .82, null, sale, 220, 0); return
    }
    if (e.pointerId !== m.id) return; const dx = e.clientX - m.x, dy = e.clientY - m.y
    if (!m.lleva) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return; const s = dx < 0 ? 1 : -1; if (m.s && m.s !== s) return; if (!giro && !coge(s)) return; m.lleva = true; m.s = s; e.currentTarget.setPointerCapture(m.id) }
    const v = vuela.current; if (!v) return; cancelAnimationFrame(v.turno); m.v = (e.clientX - m.x1) / Math.max(1, e.timeStamp - m.t); m.x1 = e.clientX; m.t = e.timeStamp
    // El filo de la hoja sigue a la mano. En el móvil la de antes entra ya de canto, porque lo que queda a la izquierda de las anillas no se ve
    const x = (m.s > 0 ? 1 : deDos() ? -1 : 0) + dx / W() * (deDos() ? 1 : 1.5); v.t = Math.acos(Math.min(1, Math.max(-1, x))) / Math.PI; v.hoja.gira(v.t); if (!m.calco && v.t > .25 && v.t < .75) { m.calco = true; v.hoja.calca() }
  }
  const suelta = e => {
    const m = mano.current; mano.current = null; if (!m || e.pointerId !== m.id) return
    if (!m.lleva) { if (m.s && e.type === 'pointerup' && giro) pasaYa(m.s); return } // un toque en el borde también la pasa
    const v = vuela.current; if (!v) return; const hecho = m.s > 0 ? v.t : 1 - v.t; if (e.type === 'pointerup' && (hecho > (deDos() ? .5 : m.s > 0 ? .28 : .62) || m.v * m.s < -.35)) pasaYa(m.s); else deja()
  }
  const pasaYa = s => { const j = i + s; vuela.current.va = true; sube(); anima(s > 0 ? 1 : 0, () => { recoge(); ponI(j) }, sale, 200, 620) }

  // ---------- Al llegar está cerrada, salvo que la dirección sea la de un artículo: entonces se abre por él
  const busca = useCallback(() => pliegos.findIndex(p => p.id === location.hash.slice(1)), [pliegos.length])
  useEffect(() => {
    if (llega && !location.hash) history.replaceState(null, '', `/constitucion#${llega}`) // desde aquí, como si se hubiera llegado por la dirección de siempre, y al pasar la hoja no se queda la de antes
    const k = busca(); if (k < 0) return ponAbierta(false); ponI(k); if (quieto()) { ponAbierta(true); return }
    const turno = setTimeout(() => ponAbierta(true), 250); return () => clearTimeout(turno)
  }, [])
  const llegan = useRef(pliegos.length)
  useEffect(() => {
    const f = () => { const k = busca(); if (k >= 0) pasa(k) }; addEventListener('hashchange', f)
    if (llegan.current !== pliegos.length) { llegan.current = pliegos.length; f() } // las hojas de firmas llegan después, y la dirección puede ser la de una
    return () => removeEventListener('hashchange', f)
  }, [busca, pasa])
  const direccion = useRef(0) // la hoja que dice la dirección. Mientras no se pase ninguna no se toca, que puede ser la de una que aún no ha llegado
  useEffect(() => {
    if (direccion.current === i) return; direccion.current = i
    const { id } = pliegos[i]; if (location.hash.slice(1) !== id) history.replaceState(null, '', i ? `#${id}` : location.pathname)
    const l = indice.current, e = l.querySelector('[aria-current]'); if (l.scrollWidth > l.clientWidth && e) l.scrollTo({ left: e.offsetLeft - (l.clientWidth - e.offsetWidth) / 2, behavior: quieto() ? 'instant' : 'smooth' }) // en el móvil las pestañas se arrastran
  }, [i])
  useEffect(() => {
    if (seguida) return
    const f = e => { if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); if (s > 0 && !abierta) ponAbierta(true); else pasa(aqui.current + s) } }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  }, [seguida, abierta, pasa])

  const conPestana = pliegos.filter(p => p.pestana), pestana = Math.max(...pliegos.map((p, k) => p.pestana && k <= i ? k : 0)), actual = pliegos[i], Caja = seguida ? Documento : 'div'
  const clase = k => giro ? k === giro.a ? css.queda : k === giro.b ? css.llega : '' : k === i ? css.abierto : Math.abs(k - i) === 1 ? css.cerca : ''
  const escrita = giro ? giro.s > 0 ? giro.a : giro.b : i // la que se va sigue escrita; la que llega se escribe al llegar
  const monta = k => seguida || Math.abs(k - escrita) < 2 || giro && (k === giro.a || k === giro.b) // lo pegado en las hojas lejanas no se dibuja, y lo de la siguiente espera a que se pose la que está en el aire
  const cambiaModo = () => { recoge(); ponSeguida(!seguida); marco.current.focus({ preventScroll: true }) } // el botón que se ha pulsado desaparece, y el foco no se puede quedar en el aire
  const cara = (p, k, lado) => <div key={lado} className={`${css.pagina} ${css[lado]} ${p.guarda && lado === 'izquierda' ? css.guarda : ''}`} data-cara={lado}>{lado === 'derecha' ? p.texto : monta(k) && p.anexo}{p.pie && lado === 'derecha' && <p className={`libro ${css.folio}`}>{p.pie}</p>}</div>
  return (
    <div className={`${css.marco} ${seguida ? '' : `${css.carpeta} ${abierta ? css.abierta : css.cerrada}`}`} style={{ '--cuantas': conPestana.length }} data-seguida={seguida || undefined} ref={marco} tabIndex={-1}>
      <Caja className={css.libro} ref={seguida ? undefined : libro} {...!seguida && { onPointerDown: baja, onPointerMove: mueve, onPointerUp: suelta, onPointerCancel: suelta, onPointerLeave: () => { if (giro?.mano && !mano.current && !vuela.current?.va) deja() }, 'data-borde': giro?.mano ? giro.s : undefined }}>
        <nav className={css.indice} aria-label="Títulos"><ol ref={indice}>{pliegos.map((p, k) => p.pestana && (
          <li key={p.id} data-va={k} data-papel={p.papel} className={`${css.pestana} ${k < pestana ? css.pasada : ''} ${p.papel === 'voto' ? css.vota : ''} ${giro && k >= giro.a && k < giro.b ? css.volando : ''}`} style={{ '--k': conPestana.indexOf(p) }}><a href={`#${p.id}`} aria-label={p.titulo ?? p.nombre} aria-current={k === pestana ? 'true' : undefined} onClick={e => { if (seguida || e.metaKey || e.ctrlKey) return; e.preventDefault(); pasa(k) }}>{p.pestana}</a></li>
        ))}</ol></nav>
        <div className={css.pasta} aria-hidden="true"><Cuero /><i className={css.canto} /><Lomo /></div>
        <div className={css.riel} aria-hidden="true" />
        <div className={`${css.taco} ${css.leidas}`} style={{ '--n': i }} aria-hidden="true" /><div className={`${css.taco} ${css.porLeer}`} style={{ '--n': fin - i }} aria-hidden="true" />
        {pliegos.map((p, k) => <section key={p.id} id={p.suyo ? undefined : p.id} data-pliego={k} data-papel={p.papel} className={`${css.pliego} ${clase(k)} ${k === escrita ? 'visto' : ''}`} aria-label={p.nombre} inert={!seguida && abierta === false}>{p.alReves ? [cara(p, k, 'izquierda'), cara(p, k, 'derecha')] : [cara(p, k, 'derecha'), cara(p, k, 'izquierda')]}</section>)}
        <div className={css.vuelo} ref={hueco} aria-hidden="true" inert />
        <div className={css.anillas} aria-hidden="true">{[0, 1, 2, 3].map(k => <Anilla key={k} />)}</div>
        <button className={css.tapa} type="button" onClick={() => pon(true)} tabIndex={-1} aria-hidden="true"><span className={css.fuera}><Piel tapa={TAPA} cerrada={!abierta} className={css.cuero} /></span><span className={css.dentro}><Cuero /><Aguas /></span></button>
      </Caja>
      <Filtros />
      {!seguida && <div className={css.alLado} inert={!!abierta}><div>{alAbrir}<button className="boton" type="button" ref={abre} onClick={() => { pon(true); sube() }}>Abrir</button><button className="enlace" type="button" onClick={cambiaModo}>Leerla seguida</button></div><div onClick={salta}>{atajos}</div></div>}
      <div className={css.mandos}>
        <button className={`${css.flecha} ${css.atras}`} type="button" onClick={() => pasa(i - 1)} aria-label={i ? 'Hoja anterior' : 'Cerrar la carpeta'} disabled={!abierta}><Punta /></button>
        <p role="status">{actual.nombre}</p>
        <button className={`${css.flecha} ${css.alante}`} type="button" ref={alante} onClick={() => abierta ? pasa(i + 1) : ponAbierta(true)} aria-label={abierta ? 'Hoja siguiente' : 'Abrir la carpeta'} aria-disabled={i === fin}><Punta /></button>
      </div>
      <div className={css.modo}>
        {!seguida && actual.enX && <a className="enlace" href={actual.enX} target="_blank" rel="noopener">Compartir este artículo en X</a>}
        <button className="enlace" type="button" onClick={cambiaModo}>{seguida ? 'Volver a la carpeta' : 'Leerla seguida'}</button>
      </div>
    </div>
  )
}

const Punta = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L17 12L9 20" /></svg>
const Anilla = () => <svg viewBox="0 0 84 30"><path d="M8 22C8 3 76 3 76 22" /><path d="M8 22C8 3 76 3 76 22" /><path d="M12 14C24 5 52 5 66 10" /></svg>
