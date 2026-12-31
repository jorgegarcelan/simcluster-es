import { Escudo } from '../diseno/Escudo.jsx'
import css from './carpeta.module.css'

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
