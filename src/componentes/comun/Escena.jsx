'use client'
import { usePathname } from 'next/navigation'
import { seccionDe } from './Barra.jsx'
import './aires.css'

// PRUEBA: el grabado que va detrás del título, según la sección
const DE = { Panel: 'panel', País: 'pais', Participa: 'participa', Estado: 'estado', Nosotros: 'nosotros' }
export function Escena() {
  const ruta = usePathname(), s = ruta !== '/' && (DE[seccionDe(ruta)?.[0]] ?? 'nosotros') // las que no son de ninguna sección, con la bandera
  return s ? <div className="escena" aria-hidden="true"><img src={`/menu/ancha-${s}.webp`} width="2160" height="600" alt="" /></div> : null
}
