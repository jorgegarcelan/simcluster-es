'use client'
import { useEffect, useRef } from 'react'
import { quieto } from '../comun/sesion.js'
import { Escudo } from '../diseno/Escudo.jsx'
import { encuaderna, letrasDeLaTapa } from './piel.js'
import css from './carpeta.module.css'

const REPOSO = [.24, -.12] // la luz, cuando nadie la mueve: de arriba a la izquierda

// La piel de la tapa. La luz va detrás del ratón mientras la carpeta está cerrada
export function Piel({ cerrada }) {
  const hueco = useRef(null), viva = useRef(cerrada); viva.current = cerrada
  useEffect(() => {
    let fuera = false, turno = 0, hecha = null, ahora = [...REPOSO], va = REPOSO, mide = '', tarda
    const paso = () => { turno = 0; ahora = ahora.map((v, i) => v + (va[i] - v) * .09); hecha?.luz(...ahora); if (Math.hypot(va[0] - ahora[0], va[1] - ahora[1]) > .004) turno = requestAnimationFrame(paso) }
    const monta = () => { // con otro tamaño se pinta en otro lienzo: el grano no se estira
      const e = hueco.current, ya = `${e.clientWidth} ${e.clientHeight}`; if (fuera || ya === mide || !e.clientWidth) return; mide = ya
      const cv = document.createElement('canvas'); e.append(cv); const antes = hecha; hecha = encuaderna(cv); hecha.luz(...ahora); while (e.children.length > 1) e.firstChild.remove(); antes?.para()
    }
    const o = new ResizeObserver(() => { clearTimeout(tarda); tarda = setTimeout(monta, mide ? 200 : 0) }); letrasDeLaTapa().catch(() => {}).then(() => { if (!fuera) o.observe(hueco.current) })
    const mueve = e => { if (!viva.current || e.pointerType !== 'mouse') return; const r = hueco.current.getBoundingClientRect(); va = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(v => Math.min(1.6, Math.max(-.6, v))); if (!turno) turno = requestAnimationFrame(paso) }
    if (!quieto()) addEventListener('pointermove', mueve, { passive: true })
    return () => { fuera = true; clearTimeout(tarda); cancelAnimationFrame(turno); o.disconnect(); removeEventListener('pointermove', mueve); hecha?.para(); hueco.current?.replaceChildren() }
  }, [])
  return <span className={css.cuero} ref={hueco} />
}

// Lo que se ve menos no necesita tanto: el mismo grano, con la luz que ya traen los filtros del navegador
export const Cuero = () => <svg className={css.cuero} aria-hidden="true"><rect width="100%" height="100%" filter="url(#cuero)" /></svg>
// El papel de aguas de las guardas: franjas de color removidas con un peine
export const Aguas = () => <svg className={css.aguas} aria-hidden="true"><rect x="-30%" y="-30%" width="160%" height="160%" fill="url(#franjas)" filter="url(#peine)" /></svg>
export const Lomo = () => <span className={css.lomera}><Cuero /><span className={css.tejuelo}><Escudo hueco="var(--verde)" /></span></span>

const FRANJAS = [['--piel', 9], ['--oro', 1.5], ['--boli', 7], ['--papel', 3], ['--verde', 8], ['--papel-voto', 5], ['--piel', 6], ['--oro', 1.5], ['--verde-oscuro', 6], ['--papel', 2], ['--boli', 5], ['--papel-voto', 4]]
export const Filtros = () => {
  let y = 0
  return (
    <svg className={css.filtros} width="0" height="0" aria-hidden="true">
      <filter id="cuero" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feTurbulence type="turbulence" baseFrequency=".21 .24" numOctaves="2" seed="4" /><feDiffuseLighting surfaceScale="2.4" diffuseConstant="1.2" style={{ lightingColor: 'var(--piel)' }}><feDistantLight azimuth="235" elevation="56" /></feDiffuseLighting></filter>
      <pattern id="franjas" width="40" height="58" patternUnits="userSpaceOnUse">{FRANJAS.map(([c, h], i) => { const r = <rect key={i} y={y} width="40" height={h + .5} style={{ fill: `var(${c})` }} />; y += h; return r })}</pattern>
      <filter id="peine" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".02 .009" numOctaves="3" seed="21" /><feDisplacementMap in="SourceGraphic" scale="130" xChannelSelector="R" yChannelSelector="G" /></filter>
    </svg>
  )
}
