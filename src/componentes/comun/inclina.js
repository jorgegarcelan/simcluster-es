import { quieto } from './sesion.js'

// Lo que se podría coger se gira hacia donde está el cursor. Va en quien lo envuelve, y gira lo que tiene dentro: <div {...inclina}><div>…</div></div>
export const inclina = {
  onPointerMove(e) {
    if (e.pointerType !== 'mouse' || quieto()) return
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    e.currentTarget.firstElementChild.style.transform = `rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(-y * 14).toFixed(1)}deg)`
  },
  onPointerLeave(e) { e.currentTarget.firstElementChild.style.transform = '' },
}
