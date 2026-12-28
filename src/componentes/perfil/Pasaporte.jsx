import { relieve } from '../../lib/comun/dinero.js'
import { useLienzo } from '../comun/useLienzo.js'
import { color } from '../diseno/color.js'
import { Escudo } from '../diseno/Escudo.jsx'
import css from './pasaporte.module.css'

// Un pasaporte. Cerrado se ve la tapa; al abrirse quedan las dos páginas, o una encima de otra en el móvil. n: el número, que va perforado. izquierda y derecha: lo que lleva cada página. solicita: lo que se lee al lado mientras está cerrado
export function Pasaporte({ abierto, n, izquierda, derecha, solicita }) {
  return (
    <div className={`${css.pasaporte} ${abierto ? css.abierto : ''}`}>
      {!abierto && <div className={css.solicita}>{solicita}</div>}
      <div className={css.izquierda}>
        <div className={css.cara}><Pagina n={n}>{izquierda}</Pagina></div>
        <div className={css.tapa} aria-hidden="true"><p>República del Simcluster</p><Escudo hueco="var(--rojo-oscuro)" /><p>Pasaporte</p><svg viewBox="0 0 60 36"><path d="M2 2H58V34H2ZM2 18H18M42 18H58" /><circle cx="30" cy="18" r="11" /></svg></div>
      </div>
      <div className={css.derecha}><Pagina n={n}>{derecha}</Pagina></div>
    </div>
  )
}

function Pagina({ n, children }) {
  const fondo = useLienzo(aguas, [])
  return <div className={css.pagina}><canvas className={css.fondo} ref={fondo} aria-hidden="true" />{children}{n && <Perforado n={n} />}</div>
}

// El papel de seguridad: dos tramas de ondas, una por tinta, que se levantan al pasar por el escudo
function aguas(cv) {
  const x = cv.getContext('2d'), e = Math.min(2, devicePixelRatio || 1), W = cv.width / e, H = cv.height / e, lado = Math.min(W * .86, H * .7), X0 = (W - lado) / 2, Y0 = (H - lado) / 2, h = relieve({ motivo: 'escudo' }, false, true)
  x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, W, H); x.lineWidth = .8
  for (const [k, tinta, fuerza] of [[1, '--verde', .2], [-1, '--rojo', .12]]) {
    x.strokeStyle = color(tinta); x.globalAlpha = fuerza; x.beginPath()
    for (let y = -10; y < H + 24; y += 8) for (let X = 0; X <= W; X += 3) {
      const i = (X - X0) / lado * 400 | 0, j = (y - Y0) / lado * 400 | 0, sube = i >= 0 && i < 400 && j >= 0 && j < 400 ? h[j * 400 + i] : 0
      x[X ? 'lineTo' : 'moveTo'](X, y + 4 * Math.sin(X / 46 * k + y / 30) - sube * 7 * k)
    }
    x.stroke()
  }
}

// El número, hecho de agujeros. En la página de la izquierda se ve del revés, porque la aguja atraviesa el pasaporte entero
const CIFRAS = ['14 17 19 21 25 17 14', '4 12 4 4 4 4 14', '14 17 1 2 4 8 31', '31 2 4 2 1 17 14', '2 6 10 18 31 2 2', '31 16 30 1 1 17 14', '6 8 16 30 17 17 14', '31 1 2 4 8 8 8', '14 17 17 14 17 17 14', '14 17 17 15 1 2 12'].map(c => c.split(' ').map(Number))
function Perforado({ n }) {
  const l = [...String(n).padStart(4, '0')]
  return (
    <svg className={css.perforado} viewBox={`0 0 ${l.length * 6 - 1} 7`} aria-hidden="true">
      {l.flatMap((c, i) => CIFRAS[c].flatMap((fila, y) => [0, 1, 2, 3, 4].filter(x => fila >> 4 - x & 1).map(x => <circle key={`${i} ${x} ${y}`} cx={i * 6 + x + .5} cy={y + .5} r=".34" />)))}
    </svg>
  )
}
