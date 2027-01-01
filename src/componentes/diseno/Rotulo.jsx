'use client'
import { useLienzo } from '../comun/useLienzo.js'
import { quieto } from '../comun/sesion.js'
import { color } from './color.js'

// Una palabra en Buril, grabada a líneas como la bandera: llena donde le da la luz y en rayas donde no. Las líneas siguen por fuera, muy tenues, y al pasar por una letra suben.
// La luz entra al llegar a ella y después va detrás del cursor. Adorna: lo que dice tiene que estar escrito también en otro sitio
// caja: dónde va, según lo que mida el lienzo, en px: { x, base, ancho }
export function Rotulo({ dice, caja, paso = 4, className }) {
  const ref = useLienzo(cv => graba(cv, { dice, caja, paso }), [dice], () => document.fonts.load(`40px ${color('--letra-versal')}`, dice))
  return <canvas ref={ref} className={className} aria-hidden="true" />
}

const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const aclara = h => `rgb(${[1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .55 + 255 * .45)).join()})` // un color-mix aquí dentro no lo entienden todos los navegadores
const otro = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) })
const CADA = 5, CORTO = 6 // cada cuántos px se mide una línea, y a cuánto se encoge la palabra para saber por dónde suben

function graba(cv, { dice, caja, paso }) {
  const w = cv.clientWidth, h = cv.clientHeight, e = cv.width / w, x = cv.getContext('2d'), sitio = caja(w, h), letra = color('--letra-versal')
  // La palabra, que recorta, y la misma en pequeño y borrosa, que levanta las líneas
  const molde = otro(cv.width, cv.height), m = molde.getContext('2d'); m.font = `100px ${letra}`; m.letterSpacing = '-1px'
  const mide = m.measureText(dice), ancho = mide.actualBoundingBoxLeft + mide.actualBoundingBoxRight, cuerpo = sitio.ancho / ancho * 100
  m.scale(e, e); m.font = `${cuerpo}px ${letra}`; m.letterSpacing = `${-cuerpo / 100}px`; m.fillText(dice, sitio.x + mide.actualBoundingBoxLeft * cuerpo / 100, sitio.base)
  const a = Math.ceil(w / CORTO), b = Math.ceil(h / CORTO), s = otro(a, b).getContext('2d', { willReadFrequently: true }); s.drawImage(molde, 0, 0, a, b); const D = s.getImageData(0, 0, a, b).data
  const dentro = (X, Y) => { const i = Math.min(a - 1.001, Math.max(0, X / CORTO - .5)), j = Math.min(b - 1.001, Math.max(0, Y / CORTO - .5)), p = i | 0, q = j | 0, f = i - p, g = j - q, d = (u, v) => D[(Math.min(b - 1, v) * a + Math.min(a - 1, u)) * 4 + 3]; return ((d(p, q) * (1 - f) + d(p + 1, q) * f) * (1 - g) + (d(p, q + 1) * (1 - f) + d(p + 1, q + 1) * f) * g) / 255 }

  // Por dónde va cada línea no cambia con la luz, así que se calcula una vez
  const alza = Math.min(paso * 1.6, cuerpo * .03), lineas = []
  for (let k = -2; k * paso < h + paso * 2; k++) { const l = []; for (let X = 0; X <= w + CADA; X += CADA) { const Y = k * paso; l.push(X, Y - alza * dentro(X, Y) + paso * .8 * Math.sin(X / 170 + Y / 60) + paso * .5 * Math.sin(X / 71 - Y / 90)) } lineas.push(l) }

  const tinta = otro(cv.width, cv.height), t = tinta.getContext('2d'), BLANCO = color('--blanco'), VERDE = color('--verde-bandera'), CLARO = aclara(VERDE), alcance = Math.max(sitio.ancho * .62, 220)
  const descansa = { x: sitio.x + sitio.ancho * .7, y: sitio.base - cuerpo * .9 }, luz = { ...descansa }, va = { ...descansa }
  const pinta = () => {
    const cuanta = (X, Y) => 1 - suave(.12, 1, Math.hypot(X - luz.x, (Y - luz.y) * 1.25) / alcance)
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, tinta.width, tinta.height); t.setTransform(e, 0, 0, e, 0, 0)
    const g = t.createRadialGradient(luz.x, luz.y, alcance * .1, luz.x, luz.y, alcance * 1.1); g.addColorStop(0, BLANCO); g.addColorStop(.6, BLANCO); g.addColorStop(1, CLARO); t.fillStyle = g; t.beginPath()
    for (const l of lineas) { // cada una es una cinta, más gorda donde hay luz
      const alto = []; for (let i = 0; i < l.length; i += 2) alto.push(paso * (.24 + .85 * cuanta(l[i], l[i + 1]) ** 1.4) / 2)
      for (let i = 0; i < alto.length; i++) t[i ? 'lineTo' : 'moveTo'](l[2 * i], l[2 * i + 1] - alto[i]); for (let i = alto.length - 1; i >= 0; i--) t.lineTo(l[2 * i], l[2 * i + 1] + alto[i]); t.closePath()
    }
    t.fill(); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'destination-in'; t.drawImage(molde, 0, 0)
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height); x.setTransform(e, 0, 0, e, 0, 0)
    const f = x.createRadialGradient(luz.x, luz.y, 0, luz.x, luz.y, alcance * 1.5); f.addColorStop(0, VERDE); f.addColorStop(1, 'transparent'); x.strokeStyle = f; x.lineWidth = Math.max(.6, paso * .2); x.beginPath()
    for (const l of lineas) for (let i = 0; i < l.length; i += 2) x[i ? 'lineTo' : 'moveTo'](l[i], l[i + 1])
    x.stroke(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(molde, 0, 0); x.globalCompositeOperation = 'source-over'; x.drawImage(tinta, 0, 0)
  }
  if (quieto()) { pinta(); return }

  let turno = 0, freno = .03
  const anda = () => { turno = 0; luz.x += (va.x - luz.x) * freno; luz.y += (va.y - luz.y) * freno; pinta(); if (Math.hypot(va.x - luz.x, va.y - luz.y) > .6) mueve() }, mueve = () => { turno ||= requestAnimationFrame(anda) }
  const corta = new AbortController(), oye = { passive: true, signal: corta.signal }, zona = cv.parentElement
  zona.addEventListener('pointermove', p => { if (p.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); freno = .09; va.x = p.clientX - r.left; va.y = p.clientY - r.top; mueve() }, oye)
  zona.addEventListener('pointerleave', () => { freno = .04; Object.assign(va, descansa); mueve() }, oye)
  luz.x = sitio.x - alcance * .6; pinta()
  const llega = new IntersectionObserver(([i]) => { if (i.isIntersecting) { llega.disconnect(); mueve() } }, { threshold: .4 }); llega.observe(cv)
  return () => { corta.abort(); llega.disconnect(); cancelAnimationFrame(turno) }
}
