import { CAMPO, CORONA, GRUESO, LLAVES, NODOS, PUERTA, RED } from '../../lib/comun/escudo.js'
import css from './holograma.module.css'

// El holograma del DNIA: el escudo, rodeado de rayos, que cambia de color según le da la luz. Va encima del dibujo y no dentro: así vale para el diseño que gane el concurso, y no sale en el DNIA que se guarda
const RAYOS = Array.from({ length: 90 }, (_, i) => { const a = i / 45 * Math.PI, p = r => `${(150 + r * Math.cos(a)).toFixed(1)} ${(150 + r * Math.sin(a)).toFixed(1)}`; return `M${p(121)}L${p(i % 2 ? 138 : 149)}` }).join('')
const FORMA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><mask id="h"><path fill="white" d="${LLAVES}${CORONA}${CAMPO}"/><path fill="none" stroke="black" stroke-width="${GRUESO}" stroke-linejoin="round" d="${RED}"/><path d="${PUERTA}${NODOS}"/></mask><path transform="translate(39 41) scale(1.1)" mask="url(#h)" d="M0 0H200V200H0Z"/><g fill="none" stroke="black"><circle cx="150" cy="150" r="118"/><path d="${RAYOS}"/></g></svg>`
const forma = { maskImage: `url("data:image/svg+xml,${encodeURIComponent(FORMA)}")` }

export const Holograma = () => <i className={css.holograma} style={forma} aria-hidden="true" />
