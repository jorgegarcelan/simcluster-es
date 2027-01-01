'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef } from 'react'
import { Dnia } from '../portada/Dnia.jsx'
import { refresca, useYo } from '../comun/sesion.js'
import css from './que-es.module.css'

const EJEMPLO = { cargo: 'Notario/a de Pestañas Abiertas', provincia: '28' }

// Tu DNIA, si tienes. Si no, uno de ejemplo
export function Muestra() {
  const g = useYo(), lienzo = useRef(null); useEffect(() => { refresca() }, [])
  const d = useMemo(() => g ? { arroba: g.a, numero: g.n, fecha: g.t ? +new Date(g.t) : Date.UTC(2026, 11, 27, 12), cargo: g.k?.[0], provincia: g.p, pais: g.e, sellado: g.j, ver: g.ver } : EJEMPLO, [g])
  return <div className={css.muestra}><Dnia ref={lienzo} d={d} golpe={0} /></div>
}
export function Saca() { return useYo() === null && <p className={css.saca}><Link className="boton" href="/jura">Tomar posesión</Link></p> }
