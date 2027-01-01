// Cambia la página con una transición, donde el navegador sepa y si no se ha pedido menos movimiento
import { flushSync } from 'react-dom'
import { quieto } from './sesion.js'

export function transita(f) { if (!document.startViewTransition || quieto()) return f(); document.startViewTransition(() => flushSync(f)) }
