import { useRef } from 'react'
import { billete, calcada, canto, fuentes, moneda, relieve, reverso } from '../../lib/comun/dinero.js'
import { cuentaBillete, cuentaMoneda, cuentaReverso, MUESTRA } from '../../lib/comun/disenos.js'
import { imagen } from '../../lib/comun/imagenes.js'
import { quieto } from './sesion.js'
import { useFoto } from './useFoto.js'
import { useLienzo } from './useLienzo.js'
import css from './dinero.module.css'

// Una cara de la moneda. d: el diseño, como lo da lee(). nombre: cómo se llama la moneda. cruz: la cara del número. sola: sin letras ni cenefa, para enseñarla muy pequeña. lapiz: calcada en un papel, mientras no es de verdad
// Cuando cambia lo que lleva, un relieve se convierte en el otro
export function Moneda({ d, nombre, cruz = false, sola = false, lapiz = false, className = '', ...mas }) {
  const antes = useRef(null), { motivo, metal, forma, vale, leyenda } = d
  const ref = useLienzo(cv => {
    const h = relieve(d, cruz, sola), de = antes.current, pinta = alturas => (lapiz ? calcada : moneda)(cv, d, { h: alturas, cruz, nombre, sola }); antes.current = h
    if (!de || de === h || quieto()) return pinta(h)
    let turno, va; const t0 = performance.now(), entre = new Float32Array(h.length)
    const paso = t => { const q = Math.min(1, Math.max(0, t - t0) / 420), s = q * q * (3 - 2 * q); if (q === 1) return pinta(va = h); for (let i = 0; i < h.length; i++) entre[i] = de[i] + (h[i] - de[i]) * s; pinta(va = entre); turno = requestAnimationFrame(paso) }
    paso(t0); return () => { cancelAnimationFrame(turno); antes.current = va } // si se corta a medias, el siguiente sale de donde se quedó
  }, [motivo, metal, forma, vale, leyenda, nombre, cruz, sola, lapiz], fuentes)
  return <canvas ref={ref} className={`${css.moneda} ${className}`} role="img" aria-label={cuentaMoneda(d)} {...mas} />
}

// Lo que tiene dos caras. Se inclina hacia el ratón y se le da la vuelta al pulsarlo. dice: para quien no lo ve. otra: si se enseña la de detrás
const callada = { role: undefined, 'aria-label': undefined }
function Entera({ dice, otra, vuelta, className, children }) {
  const inclina = e => {
    if (e.pointerType !== 'mouse' || quieto()) return
    const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style; s.setProperty('--ry', `${(((e.clientX - r.left) / r.width - .5) * 44).toFixed(1)}deg`); s.setProperty('--rx', `${((.5 - (e.clientY - r.top) / r.height) * 32).toFixed(1)}deg`)
  }
  const suelta = e => { e.currentTarget.style.removeProperty('--ry'); e.currentTarget.style.removeProperty('--rx') }
  return (
    <button className={`${css.entera} ${otra ? css.otra : ''} ${className}`} type="button" onClick={vuelta} onPointerMove={inclina} onPointerLeave={suelta} aria-label={`${dice}: darle la vuelta`}>
      <span className={css.disco}>{children}</span>
    </button>
  )
}
// La moneda, con su canto. cruz: qué cara se enseña
export function MonedaEntera({ d, nombre, cruz, vuelta, className = '' }) {
  return (
    <Entera dice={`${cuentaMoneda(d)}. Se ve la ${cruz ? 'cruz' : 'cara'}`} otra={cruz} vuelta={vuelta} className={className}>
      {[0, .2, .4, .6, .8, 1].map(i => <Canto key={i} d={d} i={i} />)}
      <Moneda d={d} nombre={nombre} className={css.frente} {...callada} />
      <Moneda d={d} nombre={nombre} className={css.dorso} cruz {...callada} />
    </Entera>
  )
}
function Canto({ d, i }) { const ref = useLienzo(cv => canto(cv, d), [d.metal, d.forma]); return <canvas ref={ref} style={{ '--i': i }} /> }

// El billete. de: de quién es la cara, { a, ver }. suelta: si hace falta, pide la foto fuera
export function Billete({ d, nombre, de, suelta = false, className = '', ...mas }) {
  const foto = useFoto(de?.a, de?.ver, suelta), { motivo, tinta, billete: vale, puntas, cruce, hondura, leyenda } = d
  const ref = useLienzo(cv => { billete(cv, d, { nombre, a: de?.a, foto }) }, [motivo, tinta, vale, puntas, cruce, hondura, leyenda, nombre, de?.a, foto], fuentes)
  return <canvas ref={ref} className={`${css.billete} ${className}`} role="img" aria-label={cuentaBillete(d, de?.a)} {...mas} />
}
function Reverso({ d, nombre, className }) {
  const ref = useLienzo(cv => { reverso(cv, d, { nombre }) }, [d.reverso, d.tinta, d.billete, d.puntas, d.cruce, d.hondura, d.leyenda, nombre], fuentes)
  return <canvas ref={ref} className={`${css.billete} ${className}`} />
}
// El billete por las dos caras. dorso: si se enseña el reverso
export function BilleteEntero({ d, nombre, de, dorso, vuelta, className = '' }) {
  return (
    <Entera dice={dorso ? cuentaReverso(d) : `${cuentaBillete(d, de?.a)}. Se ve el anverso`} otra={dorso} vuelta={vuelta} className={`${css.papel} ${className}`}>
      <Billete d={d} nombre={nombre} de={de} suelta className={css.frente} {...callada} />
      <Reverso d={d} nombre={nombre} className={css.dorso} />
    </Entera>
  )
}

// Cómo es el dinero de una candidatura: su primera imagen o, si no lleva ninguna, una moneda de muestra con su nombre grabado. x: la candidatura, o nada
export function Dinero({ x, className = '', ...mas }) {
  if (!x?.imagenes) return <Moneda d={MUESTRA} nombre={x?.texto ?? ''} cruz className={className} {...mas} />
  return <img {...imagen(x.imagenes[0])} alt={`El diseño de «${x.texto}»`} className={`${css.imagen} ${className}`} loading="lazy" decoding="async" {...mas} />
}
