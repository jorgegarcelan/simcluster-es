'use client'
import { useEffect, useRef } from 'react'
import { quieto } from '../comun/sesion.js'
import { encuaderna, letras } from './piel.js'

const REPOSO = [.24, -.12] // la luz, cuando nadie la mueve: de arriba a la izquierda

// Una tapa de piel, o la chapa de una embajada, que llena su caja. tapa: { hierros, letras… }, lo que pide encuaderna() y las letras que usa. La luz va detrás del ratón mientras está cerrada
export function Piel({ tapa, cerrada, className }) {
  const hueco = useRef(null), viva = useRef(cerrada); viva.current = cerrada
  useEffect(() => {
    let fuera = false, turno = 0, hecha = null, ahora = [...REPOSO], va = REPOSO, mide = '', tarda
    const paso = () => { turno = 0; ahora = ahora.map((v, i) => v + (va[i] - v) * .09); hecha?.luz(...ahora); if (Math.hypot(va[0] - ahora[0], va[1] - ahora[1]) > .004) turno = requestAnimationFrame(paso) }
    const monta = () => { // con otro tamaño se pinta en otro lienzo: el grano no se estira
      const e = hueco.current, ya = `${e.clientWidth} ${e.clientHeight}`; if (fuera || ya === mide || !e.clientWidth) return; mide = ya
      const cv = document.createElement('canvas'); e.append(cv); const antes = hecha; hecha = encuaderna(cv, tapa); hecha.luz(...ahora); while (e.children.length > 1) e.firstChild.remove(); antes?.para()
    }
    const o = new ResizeObserver(() => { clearTimeout(tarda); tarda = setTimeout(monta, mide ? 200 : 0) }); letras(tapa.letras).catch(() => {}).then(() => { if (!fuera) o.observe(hueco.current) })
    const mueve = e => { if (!viva.current || e.pointerType !== 'mouse') return; const r = hueco.current.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; va = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(v => Math.min(1.6, Math.max(-.6, v))); if (!turno) turno = requestAnimationFrame(paso) }
    if (!quieto()) addEventListener('pointermove', mueve, { passive: true })
    return () => { fuera = true; clearTimeout(tarda); cancelAnimationFrame(turno); o.disconnect(); removeEventListener('pointermove', mueve); hecha?.para(); hueco.current?.replaceChildren() }
  }, [tapa])
  return <span className={className} ref={hueco} />
}
