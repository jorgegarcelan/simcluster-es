'use client'
import { useEffect, useRef } from 'react'
import { quieto } from '../comun/sesion.js'
import { color } from './color.js'
import css from './signos.module.css'

// El fondo responde: cerca del cursor, los menos se vuelven más, y al pulsar, o de vez en cuando, pasa una onda. Va encima de signos.svg y en su misma cuadrícula, que es la de scripts/orla.mjs
const CELDA = 15, LADO = 1080, CERCA = 150, DURA = 4200, TONOS = 8, FUERTE = .42
// Las partes del fondo que se ven: [dónde empieza, dónde acaba, si es de papel]. Suele ser una sola mesa, pero la portada tiene papel y mesa, y la cuadrícula de cada parte empieza donde empieza ella
const partes = () => { const l = [...document.querySelectorAll('main:not(.mesa)>section')]; return l.length ? l.map(e => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, !e.matches('.mesa')] }) : [[-scrollY, innerHeight, false]] }
const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

export function Signos() {
  const ref = useRef(null)
  useEffect(() => {
    if (quieto()) return
    const cv = ref.current, x = cv.getContext('2d'), tintas = [color('--papel'), color('--verde')], corta = new AbortController(), va = { x: 0, y: 0 }, esta = { x: 0, y: 0 }
    let turno = 0, espera = 0, antes = 0, fuerza = 0, quiere = 0, ondas = []
    const pinta = ahora => {
      turno = 0; const w = cv.clientWidth, h = cv.clientHeight, e = Math.min(2, devicePixelRatio || 1); if (!w) { ondas = []; return } // donde no se ve
      if (cv.width !== Math.round(w * e) || cv.height !== Math.round(h * e)) { cv.width = Math.round(w * e); cv.height = Math.round(h * e) }
      const k = 1 - .87 ** (Math.min(50, ahora - antes) / 16); antes = ahora
      esta.x += (va.x - esta.x) * k; esta.y += (va.y - esta.y) * k; fuerza += (quiere - fuerza) * k * .6; ondas = ondas.filter(o => ahora - o.t < DURA)
      const vivas = ondas.map(o => { const t = Math.max(0, ahora - o.t) / DURA; return { ...o, radio: 820 * (1 - (1 - t) ** 1.8), queda: suave(0, .08, t) * (1 - t) ** 1.4 * .7 } }), x0 = (((w - LADO) / 2) % CELDA + CELDA * 1.5) % CELDA
      x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, w, h)
      for (const [arriba, abajo, papel] of partes()) {
        const trazos = Array.from({ length: TONOS }, () => new Path2D())
        for (let b = arriba + CELDA * (.5 + Math.max(0, Math.floor(-arriba / CELDA))); b < Math.min(abajo, h + CELDA); b += CELDA) for (let a = x0; a < w + CELDA; a += CELDA) {
          let s = 0; const d = Math.hypot(a - esta.x, b - esta.y); if (d < CERCA) s = (1 - d / CERCA) ** 1.6 * fuerza
          for (const o of vivas) { const lejos = Math.abs(Math.hypot(a - o.x, b - o.y) - o.radio); if (lejos < 90) s += Math.exp(-((lejos / 40) ** 2)) * o.queda }
          if (s < .05) continue
          const r = 1.6 + 2 * Math.min(1, s), alto = r * suave(.12, .5, s), p = trazos[Math.min(TONOS - 1, Math.floor(s * TONOS))]
          p.moveTo(a - r, b); p.lineTo(a + r, b); if (alto > .4) { p.moveTo(a, b - alto); p.lineTo(a, b + alto) }
        }
        x.strokeStyle = tintas[+papel]; trazos.forEach((p, n) => { x.globalAlpha = (n + 1) / TONOS * FUERTE; x.stroke(p) })
      }
      if (ondas.length || Math.abs(quiere - fuerza) > .01 || Math.hypot(va.x - esta.x, va.y - esta.y) > .4) mueve() // si no pasa nada, no gasta
    }
    const mueve = () => { turno ||= requestAnimationFrame(pinta) }, onda = (a, b) => { ondas = [...ondas.slice(-2), { x: a, y: b, t: performance.now() }]; mueve() }
    const oye = (quien, que, f) => quien.addEventListener(que, f, { passive: true, signal: corta.signal })
    oye(window, 'pointermove', e => { if (e.pointerType !== 'mouse') return; va.x = e.clientX; va.y = e.clientY; if (fuerza < .02) Object.assign(esta, va); quiere = 1; mueve() })
    oye(document.documentElement, 'pointerleave', () => { quiere = 0; mueve() })
    oye(window, 'click', e => { if (e.detail) onda(e.clientX, e.clientY) }) // con el teclado también hay clic, pero no hay sitio
    oye(window, 'scroll', () => { if (fuerza > .02) mueve() })
    // Las que salen solas empiezan por los lados, que es donde se ve la mesa
    const otra = (dentro = 7000 + Math.random() * 5000) => { espera = setTimeout(() => { if (!document.hidden) { const lado = Math.random() * .14; onda(innerWidth * (Math.random() < .5 ? lado : 1 - lado), innerHeight * Math.random()) } otra() }, dentro) }; otra(2000)
    return () => { corta.abort(); clearTimeout(espera); cancelAnimationFrame(turno) }
  }, [])
  return <canvas className={css.signos} ref={ref} aria-hidden="true" />
}
