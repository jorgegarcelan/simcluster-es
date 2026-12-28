// La hoja que se está pasando. Se corta en tiras, cada una colgada de la anterior y girada un poco más que ella, y así el papel se curva
// Las caras son copias de las páginas de verdad, que mientras tanto no se ven. Al acabar se quita, y quedan las de verdad
import css from './carpeta.module.css'

const RETRASO = .3 // cuánto tarda en seguir el lado de las anillas al que tira
const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
const pon = (de, clase, estilo) => { const e = document.createElement('div'); e.className = clase; Object.assign(e.style, estilo); de.append(e); return e }

// Un lienzo copiado sale en blanco: se copia lo pintado, y solo donde se va a ver
const calca = (de, a, desde, hasta) => {
  const borde = de.getBoundingClientRect().left, copias = a.querySelectorAll('canvas')
  de.querySelectorAll('canvas').forEach((c, i) => { const r = c.getBoundingClientRect(), k = copias[i]; if (!c.width || r.right - borde < desde || r.left - borde > hasta) { k.width = 0; return } k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0) })
}

// hueco: donde se monta. frente y dorso: las páginas; sin dorso, papel en blanco. s: 1 si se pasa hacia delante y -1 si vuelve. pestanas: las que van con ella
// Devuelve { gira(t), calca(), quita() }. t va de 0, a la derecha, a 1, a la izquierda
export function hojaQueVuela(hueco, { frente, dorso, s, tiras, pestanas = [] }) {
  const { width: W, height: H } = frente.getBoundingClientRect(), w = W / tiras, l = [], copias = []
  const sombras = [css.aDerecha, css.aIzquierda].map(lado => pon(hueco, `${css.sombra} ${lado}`, { width: `${W}px` }))
  const cara = (tira, de, x, clase, ultima) => {
    const c = pon(tira, `${css.cara} ${clase}`, { height: `${H}px`, clipPath: `inset(-60px ${ultima && clase === css.anverso ? -80 : -.6}px -60px ${ultima && clase === css.reverso ? -80 : -.6}px)` }); if (!de) return c
    const pliego = de.closest('[data-papel]'); c.dataset.papel = pliego.dataset.papel; if (pliego.classList.contains('visto')) c.classList.add('visto') // la copia va fuera de su pliego: se lleva su papel y si ya estaba escrito
    const copia = de.cloneNode(true); copia.removeAttribute('id'); for (const e of copia.querySelectorAll('[id]')) e.removeAttribute('id')
    Object.assign(copia.style, { position: 'absolute', top: 0, left: `${-x}px`, width: `${W}px`, height: `${H}px`, margin: 0, opacity: 1, visibility: 'visible' }); c.append(copia); copias.push([de, copia, x, x + w]); return c
  }
  let en = hueco
  for (let k = 0; k < tiras; k++) {
    const tira = pon(en, css.tira, { width: `${w}px`, height: `${H}px`, ...(k && { left: `${w}px` }) }), fin = k === tiras - 1; en = tira
    l.push([tira, cara(tira, frente, k * w, css.anverso, fin), cara(tira, dorso, W - (k + 1) * w, css.reverso, fin)])
    if (fin) for (const p of pestanas) for (const clase of [css.anverso, css.reverso]) { const c = p.cloneNode(true); c.className = `${css.pestana} ${css.prestada} ${clase} ${clase === css.reverso ? css.pasada : ''} ${p.classList.contains(css.vota) ? css.vota : ''}`; c.style.top = `${p.offsetTop - hueco.offsetTop}px`; tira.append(c) }
  }
  const mira = () => { for (const c of copias) calca(...c) }; mira()
  return {
    calca: mira, quita: () => hueco.replaceChildren(),
    gira(t) {
      let antes = 0, medio = 0
      for (const [k, [tira, a, b]] of l.entries()) {
        const u = k / (tiras - 1), g = Math.PI * suave(t * (1 + RETRASO) - RETRASO * (s > 0 ? 1 - u : u)), c = Math.cos(g); if (k === tiras >> 1) medio = g
        tira.style.transform = `rotateY(${(antes - g).toFixed(4)}rad)`; antes = g
        a.style.filter = `brightness(${(.7 + .3 * Math.max(0, c)).toFixed(3)})`; b.style.filter = `brightness(${(.7 + .3 * Math.max(0, -c)).toFixed(3)})`
      }
      for (const [i, e] of sombras.entries()) { e.style.transform = `scaleX(${Math.max(0, Math.cos(medio) * (i ? -1 : 1)).toFixed(3)})`; e.style.opacity = Math.sin(medio).toFixed(3) }
    },
  }
}
