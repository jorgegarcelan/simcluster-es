import { useLienzo } from '../comun/useLienzo.js'
import { color } from '../diseno/color.js'
import { Escudo } from '../diseno/Escudo.jsx'
import { Piel } from '../diseno/Piel.jsx'
import { doraEscudo } from '../diseno/piel.js'
import { TAPA } from './tapa.js'
import css from './pasaporte.module.css'

// Un pasaporte. Cerrado se ve la tapa; al abrirse quedan las dos páginas, o una encima de otra en el móvil. n: el número, que va perforado. izquierda y derecha: lo que lleva cada página. solicita: lo que se lee al lado mientras está cerrado
export function Pasaporte({ abierto, n, izquierda, derecha, solicita }) {
  return (
    <div className={`${css.pasaporte} ${abierto ? css.abierto : ''}`}>
      {!abierto && <div className={css.solicita}>{solicita}</div>}
      <div className={css.izquierda}>
        <div className={css.cara}><Pagina>{izquierda}</Pagina></div>
        {/* Abierto, la tapa solo se ve mientras gira: no hace falta el grano de la piel */}
        <div className={css.tapa} aria-hidden="true">
          <p>República<br />del Simcluster</p><Escudo hueco="var(--piel)" /><p>Pasaporte</p><svg viewBox="-3 -3 106 66"><path d="M0 0H100V60H0ZM0 30H30M70 30H100M69 30A19 19 0 1 1 31 30A19 19 0 1 1 69 30" /></svg>
          {!abierto && <Piel tapa={TAPA} cerrada className={css.cuero} />}
        </div>
      </div>
      <div className={css.derecha}><Pagina n={n} escudo>{derecha}</Pagina></div>
    </div>
  )
}

function Pagina({ n, escudo, children }) {
  const fondo = useLienzo(cv => aguas(cv, escudo), [])
  return <div className={css.pagina}><canvas className={css.fondo} ref={fondo} aria-hidden="true" />{children}{n && <Perforado n={n} />}</div>
}

// El papel de seguridad: líneas finas que cambian de tinta de un lado a otro. Dentro del escudo se levantan y engordan, y así se ve sin dibujarle el borde, como en un billete
function aguas(cv, escudo) {
  const x = cv.getContext('2d'), e = Math.min(2, devicePixelRatio || 1), W = cv.width / e, H = cv.height / e, lado = Math.min(W, H) * .96, X0 = (W - lado) / 2, Y0 = (H - lado) / 2, m = escudo && silueta()
  const dentro = (X, Y) => { const i = (X - X0) / lado * 200 | 0, j = (Y - Y0) / lado * 200 | 0; return m && i >= 0 && i < 200 && j >= 0 && j < 200 ? m[(j * 200 + i) * 4 + 3] / 255 : 0 }
  x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, W, H)
  const tinta = x.createLinearGradient(0, 0, W, H * .4); ['--verde', '--verde', '--rojo', '--boli'].forEach((c, i) => tinta.addColorStop(i / 3, color(c))); x.strokeStyle = tinta; x.globalAlpha = .28
  const fina = new Path2D(), gruesa = new Path2D()
  for (let y = -12; y < H + 12; y += 4.5) { let a = null; for (let X = 0; X <= W + 2; X += 2) {
    const Y = y + 5 * Math.sin(X / 74 + y / 52) + 2 * Math.sin(X / 31 - y / 40), k = dentro(X, Y), b = [X, Y - 2.2 * k]
    if (a) { const t = k > .5 ? gruesa : fina; t.moveTo(...a); t.lineTo(...b) } a = b
  } }
  x.lineWidth = .5; x.stroke(fina); x.lineWidth = 1.5; x.stroke(gruesa)
}
// Qué es escudo y qué no, en un cuadro de 200 por 200
function silueta() {
  const x = Object.assign(document.createElement('canvas'), { width: 200, height: 200 }).getContext('2d', { willReadFrequently: true }); doraEscudo(x, 100, 100, 1)
  return x.getImageData(0, 0, 200, 200).data
}

// El número, hecho de agujeros
const CIFRAS = ['14 17 19 21 25 17 14', '4 12 4 4 4 4 14', '14 17 1 2 4 8 31', '31 2 4 2 1 17 14', '2 6 10 18 31 2 2', '31 16 30 1 1 17 14', '6 8 16 30 17 17 14', '31 1 2 4 8 8 8', '14 17 17 14 17 17 14', '14 17 17 15 1 2 12'].map(c => c.split(' ').map(Number))
function Perforado({ n }) {
  const l = [...String(n).padStart(4, '0')]
  return (
    <svg className={css.perforado} viewBox={`0 0 ${l.length * 6 - 1} 7`} aria-hidden="true">
      {l.flatMap((c, i) => CIFRAS[c].flatMap((fila, y) => [0, 1, 2, 3, 4].filter(x => fila >> 4 - x & 1).map(x => <circle key={`${i} ${x} ${y}`} cx={i * 6 + x + .5} cy={y + .5} r=".34" />)))}
    </svg>
  )
}
