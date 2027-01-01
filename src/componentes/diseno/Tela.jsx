'use client'
import { useEffect, useRef } from 'react'
import { quieto } from '../comun/sesion.js'
import { color } from './color.js'
import css from './tela.module.css'

// El fondo es una tela clara dibujada a líneas, como la bandera de la portada: solo se ven los pliegues donde da la luz, y entre medias queda liso. Se queda quieta al bajar, y responde: cerca del cursor las líneas se abren, y al pulsar, o de vez en cuando, pasa una onda
const HUECO = 9, PASO = 14, CERCA = 130, DURA = 4200, TONOS = 24, FUERTE = .2
const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
// Cuánto sube la tela en cada punto y cuánta luz le da, que es lo empinada que está
const pliegue = (a, b) => [Math.sin(a * 2.3 + b * 1.1) * .5 + Math.sin(a * 4.3 - b * 2.1 + 1.3) * .2 + Math.sin(a * 1.2 + b * 2.7 + .6) * .45, Math.cos(a * 2.3 + b * 1.1) * 1.15 + Math.cos(a * 4.3 - b * 2.1 + 1.3) * .86 + Math.cos(a * 1.2 + b * 2.7 + .6) * .54]

export function Tela() {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current, x = cv.getContext('2d'), corta = new AbortController(), va = { x: 0, y: 0 }, esta = { x: 0, y: 0 }
    let turno = 0, espera = 0, antes = 0, fuerza = 0, quiere = 0, ondas = []
    const pinta = ahora => {
      turno = 0; const w = cv.clientWidth, h = cv.clientHeight, e = Math.min(2, devicePixelRatio || 1); if (!w) { ondas = []; return } // donde no se ve
      if (cv.width !== Math.round(w * e) || cv.height !== Math.round(h * e)) { cv.width = Math.round(w * e); cv.height = Math.round(h * e) }
      const k = 1 - .87 ** (Math.min(50, ahora - antes) / 16); antes = ahora
      esta.x += (va.x - esta.x) * k; esta.y += (va.y - esta.y) * k; fuerza += (quiere - fuerza) * k * .6; ondas = ondas.filter(o => ahora - o.t < DURA)
      const vivas = ondas.map(o => { const t = Math.max(0, ahora - o.t) / DURA; return { ...o, radio: 900 * (1 - (1 - t) ** 1.8), queda: suave(0, .08, t) * (1 - t) ** 1.4 } })
      const trazos = Array.from({ length: TONOS }, () => new Path2D())
      for (let b = -40; b < h + 40; b += HUECO) {
        let p = null, tono = -1, xa = 0, ya = 0
        for (let a = -PASO; a < w + PASO; a += PASO) {
          let [z, luz] = pliegue(a / 900, b / 900), y = b + z * 34; luz = suave(.35, 2.3, luz)
          const dx = a - esta.x, dy = y - esta.y, d = dx * dx + dy * dy
          if (fuerza > .01 && d < 9 * CERCA * CERCA) { const s = Math.exp(-d / (CERCA * CERCA)) * fuerza; y += dy * .34 * s; luz += .55 * s }
          for (const o of vivas) { const lejos = Math.hypot(a - o.x, y - o.y) - o.radio; if (Math.abs(lejos) < 150) { const s = Math.exp(-((lejos / 60) ** 2)) * o.queda; y -= 9 * s; luz += .5 * s } }
          const n = Math.min(TONOS, Math.round(luz * TONOS)) - 1
          if (n !== tono) { p = trazos[n]; tono = n; p?.moveTo(xa, ya) } // cada trozo empieza donde acaba el de antes
          p?.lineTo(a, y); xa = a; ya = y
        }
      }
      x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, w, h); x.strokeStyle = color('--verde'); x.lineWidth = 1
      trazos.forEach((p, n) => { x.globalAlpha = (n + 1) / TONOS * FUERTE; x.stroke(p) })
      if (ondas.length || Math.abs(quiere - fuerza) > .01 || Math.hypot(va.x - esta.x, va.y - esta.y) > .4) mueve() // si no pasa nada, no gasta
    }
    const mueve = () => { turno ||= requestAnimationFrame(pinta) }, onda = (a, b) => { ondas = [...ondas.slice(-2), { x: a, y: b, t: performance.now() }]; mueve() }
    const oye = (quien, que, f) => quien.addEventListener(que, f, { passive: true, signal: corta.signal })
    const mide = new ResizeObserver(mueve); mide.observe(cv)
    if (!quieto()) {
      oye(window, 'pointermove', e => { if (e.pointerType !== 'mouse') return; va.x = e.clientX; va.y = e.clientY; if (fuerza < .02) Object.assign(esta, va); quiere = 1; mueve() })
      oye(document.documentElement, 'pointerleave', () => { quiere = 0; mueve() })
      oye(window, 'click', e => { if (e.detail) onda(e.clientX, e.clientY) }) // con el teclado también hay clic, pero no hay sitio
      // Las que salen solas empiezan por los lados, que es donde se ve la mesa
      const otra = (dentro = 7000 + Math.random() * 5000) => { espera = setTimeout(() => { if (!document.hidden) { const lado = Math.random() * .14; onda(innerWidth * (Math.random() < .5 ? lado : 1 - lado), innerHeight * Math.random()) } otra() }, dentro) }; otra(2000)
    }
    return () => { corta.abort(); mide.disconnect(); clearTimeout(espera); cancelAnimationFrame(turno) }
  }, [])
  return <canvas className={css.tela} ref={ref} aria-hidden="true" />
}
