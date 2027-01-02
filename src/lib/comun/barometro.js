// El barómetro del CIX: las encuestas que se votan en X. Cómo se cuenta su resultado y el logo del CIX, que usan la web y la imagen de X
import { corta, pesa } from './ideas.js'
import { diaDe, enX, num } from './panel.js'

// El logo: un bocadillo con dos respuestas, y una marcada, entre las llaves del escudo. Si se cambia, se cambia aquí
const caja = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`
export const CIX = {
  caja: [6, 20, 188, 160], // lo que ocupa: x, y, ancho y alto
  bocadillo: `${caja(60, 50, 80, 80, 13)}M74 128H99L74 154Z`,
  huecos: caja(69, 60, 25, 25, 3.5) + caja(101, 68, 30, 9, 4.5) + caja(69, 95, 25, 25, 3.5) + caja(101, 103, 30, 9, 4.5),
  aspa: 'M74 65L89 80M89 65L74 80', grueso: 6.5, // la de marcar una casilla
}

export const esEncuesta = id => typeof id === 'string' && /^\d{1,20}$/.test(id)
export const rutaDeEncuesta = id => `/barometro/${id}`
export const enSuPost = id => `https://x.com/i/status/${id}` // X lleva de ahí al post, sea cual sea ahora la arroba

export const votos = n => n === 1 ? '1 voto' : `${num(n)} votos`
// El resultado de una que ya se ha cerrado: cada respuesta con su parte y si es la más votada. Con empate lo son todas las que empatan. Con un decimal, como en X, para que dos que empatan no salgan distintas
const PARTE = new Intl.NumberFormat('es', { maximumFractionDigits: 1 })
export const resultado = ({ opciones, votos }) => { const tope = Math.max(...opciones.map(([, n]) => n)); return opciones.map(([que, n]) => ({ que, n, parte: `${PARTE.format(votos ? 100 * n / votos : 0)}\u00a0%`, gana: n > 0 && n === tope })) }

// Lo que se escribe en X para contar una. Quien pulsa lo puede cambiar antes de publicarlo
const CABEN = 280 - 23 // un enlace cuenta siempre como 23
export function cuentaEncuesta(e) {
  const pon = pregunta => `El barómetro del CIX: ${pregunta}\n\n${resultado(e).map(r => `${r.que}: ${r.parte}`).join('\n')}\n\n${votos(e.votos)} en X.`
  return enX(pon(corta(e.pregunta, CABEN - 2 - pesa(pon('')))), rutaDeEncuesta(e.id))
}

// Cuándo se cierra, dentro de una frase: «hoy a las 19:00», «mañana a la 1:00», «el viernes 15 de enero a las 19:00». Siempre, la hora de Madrid
const madrid = mas => new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', ...mas }), HORA = madrid({ hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }), DIA = madrid({ weekday: 'long', day: 'numeric', month: 'long' })
export const queDia = t => DIA.format(new Date(t)).replace(',', '')
export function cuando(t, ahora) {
  const hora = HORA.format(new Date(t)).replace(/^0(?=\d)/, ''), dia = Math.round((Date.parse(diaDe(t)) - Date.parse(diaDe(ahora))) / 864e5)
  return `${dia === 0 ? 'hoy' : dia === 1 ? 'mañana' : `el ${queDia(t)}`} a ${hora.startsWith('1:') ? 'la' : 'las'} ${hora}`
}
