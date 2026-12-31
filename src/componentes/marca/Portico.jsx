'use client'
import { Rotulo } from '../diseno/Rotulo.jsx'
import css from './marca.module.css'

// El nombre de la letra, grabado en la cabecera. En el ordenador va a la derecha, donde las demás páginas llevan el grabado de su sección, y en el móvil, debajo del título
const caja = (w, h) => w < 700 ? { x: 16, base: h - 24, ancho: w - 32 } : { x: w * .45, base: h - 56, ancho: w * .55 - Math.min(40, Math.max(16, w * .024)) }
export const Portico = () => <Rotulo dice="BURIL" caja={caja} paso={4} className={css.portico} />
