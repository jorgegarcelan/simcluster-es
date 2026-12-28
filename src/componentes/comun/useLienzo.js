import { useEffect, useRef } from 'react'

// Un lienzo dibujado a la medida a la que se ve: si lo encogiera el navegador, las líneas se emborronarían. Se pinta al acercarse a la pantalla, y otra vez si cambia de tamaño o cambia algo de «cambia»
// pinta(lienzo) puede devolver cómo se para, si lo que hace dura
export function useLienzo(pinta, cambia, letras) {
  const ref = useRef(null), va = useRef({}); va.current.pinta = pinta
  useEffect(() => {
    const cv = ref.current, v = va.current
    const hazlo = () => {
      const e = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * e), h = Math.round(cv.clientHeight * e); if (!w || !h) return
      v.para?.(); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } v.para = v.pinta(cv)
    }
    v.pide = () => { cancelAnimationFrame(v.turno); v.turno = requestAnimationFrame(hazlo) }
    const talla = new ResizeObserver(v.pide), o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); v.visto = true; talla.observe(cv) } }, { rootMargin: '400px' }); o.observe(cv)
    letras?.().then(() => v.visto && v.pide())
    return () => { o.disconnect(); talla.disconnect(); cancelAnimationFrame(v.turno); v.para?.(); v.visto = false }
  }, [])
  useEffect(() => { if (va.current.visto) va.current.pide() }, cambia)
  return ref
}
