import { quieto } from './sesion.js'

// Lo que se podría coger se gira hacia donde está el cursor, y le da la luz por ahí: --luz, si le da, y --luz-x y --luz-y, por dónde, de 0 a 1. Va en quien lo envuelve, y gira lo que tiene dentro: <div {...inclina}><div>…</div></div>
export const inclina = {
  onPointerMove(e) {
    if (e.pointerType !== 'mouse' || quieto()) return
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    for (const [v, n] of Object.entries({ '--luz': 1, '--luz-x': x + .5, '--luz-y': y + .5 })) e.currentTarget.style.setProperty(v, +n.toFixed(3))
    e.currentTarget.firstElementChild.style.transform = `rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(-y * 14).toFixed(1)}deg)`
  },
  onPointerLeave(e) { e.currentTarget.style.setProperty('--luz', 0); e.currentTarget.firstElementChild.style.transform = '' },
}
