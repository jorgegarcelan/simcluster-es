'use client'
import { useEffect, useRef } from 'react'
import { color } from './color.js'

// Los lados de la orla: hebras de la misma onda, cada una un poco más tarde, dentro de dos filetes. Se trazan a la medida justa para que las ondas cuadren de esquina a esquina
const S = 150, P = 60, C = 75, TAU = Math.PI * 2
function traza(cv, largo, grueso, vertical) {
  const e = Math.min(devicePixelRatio || 1, 2, 16000 / largo), s = grueso / S, L = largo / s, x = cv.getContext('2d')
  cv.width = Math.round((vertical ? grueso : largo) * e); cv.height = Math.round((vertical ? largo : grueso) * e); x.scale(e * s, e * s)
  if (vertical) { x.translate(0, L); x.rotate(-Math.PI / 2) }
  const recta = (y, a, desde = C) => { x.lineWidth = a; x.beginPath(); x.moveTo(desde, y); x.lineTo(L - desde, y); x.stroke() }
  x.strokeStyle = color('--verde'); recta(C - 34, 5); recta(C - 27, 1.2); recta(C + 27, 1.2); recta(C + 32, 2.4)
  const p = (L - 2 * S) / Math.max(1, Math.round((L - 2 * S) / P)); x.lineWidth = .9; x.lineJoin = 'round'
  for (let i = 0; i < 9; i++) for (const lado of [1, -1]) {
    x.beginPath(); for (let X = C; X <= L - C; X += 3) { const a = (X - S) / p * TAU; x.lineTo(X, C + lado * (15 + 6 * Math.cos(a)) * Math.sin(a + i / 9 * Math.PI) + 3 * lado * Math.sin(2 * a)) } x.stroke()
  }
  x.strokeStyle = color('--papel'); x.setLineDash([6, 6]); recta(C - 30.6, 2)
}

export function Orla({ className }) {
  const marco = useRef(null)
  useEffect(() => {
    let turno
    const mide = () => { const m = marco.current, w = m.clientWidth, h = m.clientHeight, g = parseFloat(getComputedStyle(m).fontSize); [...m.children].forEach((cv, i) => traza(cv, i % 2 ? h : w, g, i % 2)) }
    const o = new ResizeObserver(() => { cancelAnimationFrame(turno); turno = requestAnimationFrame(mide) }); o.observe(marco.current)
    return () => { o.disconnect(); cancelAnimationFrame(turno) }
  }, [])
  return <div className={className} ref={marco} aria-hidden="true"><canvas /><canvas /><canvas /><canvas /></div>
}
