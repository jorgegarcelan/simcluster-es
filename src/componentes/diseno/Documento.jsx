import { Orla } from './Orla.jsx'
import css from './documento.module.css'

// Un papel oficial: orla de billete, roseta de agua y sombra, con el margen ya puesto. Si van varios juntos, o en el móvil, --orla:var(--orla-fina)
export function Documento({ as: T = 'div', className = '', children, ...mas }) {
  return <T className={`${css.documento} ${className}`} {...mas}><Orla className={css.orla} />{children}</T>
}
