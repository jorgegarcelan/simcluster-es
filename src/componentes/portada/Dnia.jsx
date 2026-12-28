import { useEffect, useRef, useState } from 'react'
import { dnia, fuentes, tampon } from '../../lib/comun/dnia.js'
import { quieto } from '../comun/sesion.js'
import css from './portada.module.css'

// La foto que guarda el servidor; si no la tiene, la de Unavatar, y si tampoco, se queda la figura grabada
function useFoto(a, ver) {
  const [foto, pon] = useState(null), ruta = ver?.split('?')[0]
  useEffect(() => {
    if (!a) return
    let vale = true
    ;(async () => {
      for (const u of [ruta && `${ruta}/foto`, `https://unavatar.io/x/${a}?fallback=false`]) try {
        const r = u && await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r?.ok) continue
        const imagen = await createImageBitmap(await r.blob()); if (vale) pon({ a, imagen })
        return
      } catch { /* sin cupo o sin red */ }
    })()
    return () => { vale = false }
  }, [a, ruta])
  return foto && foto.a === a ? foto.imagen : undefined
}

// d: lo que pone en el DNIA. Se rellena mientras escribes y, cada vez que sube golpe, se estampa el sello
export function Dnia({ d, golpe, foco, ref }) {
  const foto = useFoto(d.numero && d.arroba, d.ver), [letras, ponLetras] = useState(false), ultimo = useRef(golpe)
  useEffect(() => { fuentes().then(() => ponLetras(true)) }, [])

  useEffect(() => {
    const cv = ref.current, x = cv.getContext('2d'), todo = { ...d, foto }; let turno
    const pinta = () => { dnia(cv, todo); if (d.numero) tampon(x, d.fecha, 1, d.sellado) }
    const cae = () => { // el sello llega grande y se encoge hasta su sitio
      dnia(cv, todo)
      const base = Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }), t0 = performance.now(); base.getContext('2d').drawImage(cv, 0, 0)
      const paso = t => {
        const q = Math.min(1, Math.max(0, t - t0) / 240); if (q === 1) return pinta()
        x.clearRect(0, 0, cv.width, cv.height); x.drawImage(base, 0, 0); tampon(x, d.fecha, 1 + 1.2 * (1 - q ** 3), d.sellado); turno = requestAnimationFrame(paso)
      }
      turno = requestAnimationFrame(paso)
    }
    if (golpe !== ultimo.current && !quieto()) cae(); else turno = requestAnimationFrame(pinta)
    ultimo.current = golpe
    return () => cancelAnimationFrame(turno)
  }, [d, foto, letras, golpe])

  useEffect(() => { // al apuntarte o sellarlo, que se vea
    if (!foco?.mira) return
    const c = ref.current.getBoundingClientRect(); if (c.top < 0 || c.bottom > innerHeight) ref.current.scrollIntoView({ behavior: quieto() ? 'instant' : 'smooth', block: 'center' })
  }, [foco])

  return <canvas ref={ref} className={css.dnia} width="1600" height="1000" role="img" aria-label={d.numero ? `DNIA de @${d.arroba}, número ${d.numero} en la lista${d.cargo ? `, ${d.cargo}` : ''}` : 'Tu DNIA'} />
}
