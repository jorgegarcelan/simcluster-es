'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { sitio } from '../../lib/comun/embajadas.js'
import { cuentas } from '../../lib/comun/panel.js'
import { trae, useParticipa } from '../comun/participa.js'
import { Actualidad } from './Actualidad.jsx'
import { Agenda } from './Agenda.jsx'
import { Cifras } from './Cifras.jsx'
import { MapaDelPais } from './MapaDelPais.jsx'
import { Poder } from './Poder.jsx'
import { TeToca } from './TeToca.jsx'
import { Parte } from './piezas.jsx'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Tramos } from '../diseno/Tramos.jsx'
import css from './panel.module.css'

const CADA = 3e4, dia = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' })
// En el móvil, las partes van en pestañas y se ve una. Van por el id de cada Parte
const PARTES = [['pais', 'País'], ['agenda', 'Agenda'], ['pasa', 'Actualidad'], ['manda', 'Poder']]
const mayuscula = t => t[0].toUpperCase() + t.slice(1)

// El panel del país, que es el mismo para todo el mundo. Cada cual ve además lo que puede hacer
export function Panel() {
  const { g, dentro, todo, ponTodo, falla: sinIdeas, pide, manda, falta } = useParticipa('ideas')
  const [pais, ponPais] = useState(null), [falla, ponFalla] = useState(false), [concursos, ponConcursos] = useState(null), [sinConcursos, ponSinConcursos] = useState(false), [avisos, ponAvisos] = useState(), [llega, ponLlega] = useState(null), habia = useRef(null)
  const traePais = useCallback(async () => {
    try {
      const r = { ...await trae('panel'), ahora: Date.now() }, nueva = habia.current && r.gente.findLast(x => !habia.current.has(x.a)); habia.current = new Set(r.gente.map(x => x.a)); ponPais(r); ponFalla(false); if (nueva) ponLlega(nueva)
    } catch { ponFalla(true) }
  }, [])
  const sabe = g !== undefined, traeConcursos = useCallback(() => { if (sabe) trae('concursos', dentro).then(r => { ponConcursos(r); ponSinConcursos(false) }, () => ponSinConcursos(true)) }, [sabe, dentro])
  useEffect(() => { traePais(); trae('fundadores').then(r => ponAvisos(r.avisos), () => {}) }, [traePais])
  useEffect(() => { traeConcursos() }, [traeConcursos])
  // La gente se mira cada medio minuto, por si llega alguien. Lo demás, al volver a la pestaña, que es cuando puede haber cambiado por algo que has hecho
  useEffect(() => {
    const reloj = setInterval(() => { if (!document.hidden) traePais() }, CADA), vuelve = () => { if (!document.hidden) { traePais(); traeConcursos(); if (sabe) pide() } }
    document.addEventListener('visibilitychange', vuelve); return () => { clearInterval(reloj); document.removeEventListener('visibilitychange', vuelve) }
  }, [traePais, traeConcursos, pide, sabe])

  const c = useMemo(() => pais && cuentas({ ...pais, avisos, ideas: todo?.ideas, concursos: concursos?.concursos }, pais.ahora), [pais, avisos, todo, concursos])
  // Se espera a saber quién eres y qué has hecho, para no proponerte lo que ya está
  const listo = c && sabe && (todo || sinIdeas) && (concursos || sinConcursos), mias = !!todo?.yo && !!concursos?.yo, reintenta = () => { traePais(); traeConcursos(); pide() }
  const firma = i => manda('PUT', { id: i.id, firma: true }, () => ponTodo(x => ({ ...x, ideas: x.ideas.map(y => y.id === i.id ? { ...y, firmada: true, firmas: y.firmas + 1, ultimas: [...y.ultimas, g.a] } : y) })))
  const mal = !pais && falla ? 'No se ha podido cargar cómo está el país.' : listo && (sinIdeas || sinConcursos) ? `No se han podido cargar ${sinIdeas ? sinConcursos ? 'las ideas ni los concursos' : 'las ideas' : 'los concursos'}. Lo demás está al día.` : ''
  const [parte, ponParte] = useState('pais'), partes = useRef(null)
  const cambia = id => { flushSync(() => ponParte(id)); if (partes.current.getBoundingClientRect().top < 0) partes.current.scrollIntoView() }
  // Un enlace a algo que está en otra pestaña la abre antes de que el navegador baje hasta allí
  const abre = e => { const a = e.target.closest('a[href^="#"]'), el = a && document.getElementById(a.hash.slice(1)), suya = el && PARTES.find(([id]) => document.getElementById(id)?.closest('section').contains(el)); if (suya) flushSync(() => ponParte(suya[0])) }
  return (
    <main className={`mesa ${css.pagina}`} onClickCapture={abre}>
      <Cabecera de="panel" titulo="Estado de la República" dice={<p role="status">{mal ? '' : !listo ? 'Contando a la gente…' : llega ? `Acaba de llegar @${llega.a}${sitio(llega.p, llega.e) ? `, a ${sitio(llega.p, llega.e)}` : ''}.` : mayuscula(dia.format(c.ahora))}</p>} />
      {(mal || falta) && <p role="status" className={css.falla}>{falta ? <>{falta} <a href="/api/x">Entrar con X</a></> : <>{mal} <button className="enlace" type="button" onClick={reintenta}>Probar otra vez</button></>}</p>}
      {listo && <>
        <TeToca g={g} c={c} mias={mias} />
        <div className={css.partes} data-parte={parte} ref={partes}>
          <Tramos nombre="Qué parte se ve" opciones={PARTES} vale={parte} pon={cambia} className={css.pestanas} />
          <Parte id="pais" titulo="Cómo va el país">
            <Cifras c={c} />
            <MapaDelPais g={g} c={c} />
          </Parte>
          <Agenda g={g} c={c} />
          <Actualidad g={g} c={c} concursos={concursos?.concursos} firma={firma} />
          <Poder g={g} c={c} />
        </div>
      </>}
    </main>
  )
}
