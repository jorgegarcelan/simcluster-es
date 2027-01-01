import { mide } from '../diseno/mide.js'
import { doraEscudo, letra } from '../diseno/piel.js'

// La chapa de una embajada, para Piel: latón pulido y, entre el latón, esmalte rojo sobre un fondo grabado a rayos, como el de una condecoración

// El nombre, en las líneas en las que salga más grande: { l, cuerpo }, con el cuerpo en centésimas del ancho de la chapa. Lo usan el dibujo y el texto que hay debajo, para que nada salte
const ANCHO = 84, ALTO = 20, TOPE = 11
export function reparte(nombre) {
  const p = nombre.split(' '), formas = [[nombre]]
  for (let i = 1; i < p.length; i++) { const uno = p.slice(0, i).join(' '); formas.push([uno, p.slice(i).join(' ')]); for (let j = i + 1; j < p.length; j++) formas.push([uno, p.slice(i, j).join(' '), p.slice(j).join(' ')]) }
  return formas.map(l => ({ l, cuerpo: +Math.min(TOPE, ANCHO / Math.max(...l.map(mide)), ALTO / l.length).toFixed(2) })).reduce((a, b) => b.cuerpo > a.cuerpo ? b : a)
}
export const medio = l => l.length > 1 ? 41 : 37.5 // a qué altura va el centro del nombre. Con más de un renglón baja, para no pisar lo que lleva encima

const TORNILLO = 55 // del borde al centro de cada tornillo, en milésimas del ancho, como todo lo que sigue
function hierros({ l, cuerpo }) {
  return (x, alto) => {
    x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = `${-.2 * cuerpo}px`
    // El filete, que en las esquinas rodea el tornillo
    const a = 30, r = 58, w = 1000, c = TORNILLO; x.lineWidth = 5; x.lineJoin = 'round'; x.beginPath(); const q = Math.sqrt(r * r - (c - a) ** 2)
    for (const [u, v, giro] of [[c, c, 0], [w - c, c, 1], [w - c, alto - c, 2], [c, alto - c, 3]]) { const g = Math.atan2(c - a, q); x.arc(u, v, r, Math.PI / 2 + g + giro * Math.PI / 2, -g + giro * Math.PI / 2, true) }
    x.closePath(); x.stroke()
    doraEscudo(x, 500, 148, .8)
    x.font = `${cuerpo * 10}px ${letra('--letra-titular')}`; l.forEach((t, i) => x.fillText(t, 500, medio(l) * 10 + (i - (l.length - 1) / 2) * cuerpo * 9.8 + cuerpo * .4))
  }
}

const ESMALTE = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D oro; uniform vec2 mide; uniform vec2 luz; uniform vec3 piel, metal; out vec4 sale;
float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y); }
float M; // cuánto mide una milésima del ancho, en px
float oroEn(vec2 q, float n) { return textureLod(oro, q / mide, n).a; }
float borde(vec2 q) { vec2 m = mide * .5, r = vec2(34. * M), d = abs(q - m) - m + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r.x; } // negativo hacia dentro
vec2 lados(vec2 q) { return step(mide * .5, q) * 2. - 1.; } // como sign, pero sin dar 0 en el centro, donde saldría un trozo de tornillo
vec2 esquina(vec2 q) { return (abs(q - mide * .5) - mide * .5 + ${TORNILLO}. * M) * lados(q); }
// Lo que sobresale: el marco, el dibujo y las cabezas de los tornillos
float altura(vec2 q) {
  float b = borde(q), marco = smoothstep(-11. * M, -8. * M, b) - smoothstep(-3. * M, 0., b);
  float d = (oroEn(q, 1.4) + oroEn(q + vec2(.8, .4) * M, 1.4) + oroEn(q - vec2(.8, .4) * M, 1.4) + oroEn(q + vec2(-.4, .8) * M, 1.4) + oroEn(q + vec2(.4, -.8) * M, 1.4)) / 5.;
  float t = length(esquina(q)) / (25. * M); return max(max(marco * 4., d * 2.6), t < 1. ? 7. * sqrt(1. - t * t * .8) - 2.6 : 0.) * M;
}
// Lo que refleja el latón: una habitación clara por arriba, oscura por abajo y con una ventana donde está la luz
vec3 laton(vec3 n, vec2 q, vec3 l) {
  vec3 r = reflect(vec3(0., 0., -1.), n); float raya = ruido(vec2(q.x / (40. * M), q.y / (1.1 * M))) - .5, da = max(0., dot(r, l));
  float cielo = smoothstep(-.9, .7, -r.y - r.x * .3);
  return metal * (.42 + .62 * cielo + .16 * pow(da, 3.) + .05 * raya) + vec3(1., .96, .84) * (.42 * pow(da, 24.) + .1 * pow(da, 5.));
}
void main() {
  M = mide.x / 1000.; vec2 q = uv * mide; float e = .9 * M;
  vec3 n = normalize(vec3(altura(q - vec2(e, 0.)) - altura(q + vec2(e, 0.)), altura(q - vec2(0., e)) - altura(q + vec2(0., e)), 2. * e));
  vec3 l = normalize(vec3(luz * mide - q, mide.x * .5)); vec2 hacia = normalize(l.xy + 1e-4);
  // El fondo: rayos que salen del escudo. Cada surco brilla cuando la luz le cae de lado, y por eso se mueven con ella
  vec2 c = q - vec2(mide.x * .5, 150. * M); float lejos = length(c), ang = atan(c.y, c.x), rayos = 240., s = sin(ang * rayos + sin(lejos / (16. * M)) * .8), ver = smoothstep(90. * M, 260. * M, lejos);
  vec2 lado = vec2(-c.y, c.x) / max(lejos, 1.); float sesgo = dot(lado, l.xy), abre = pow(abs(dot(normalize(c + 1e-3), hacia)), 5.);
  float brillo = .74 + ver * (.1 * s * (sesgo > 0. ? 1. : -1.) * smoothstep(0., .35, abs(sesgo)) ) + .2 * abre * smoothstep(40. * M, 260. * M, lejos) + .12 * l.z;
  // El esmalte se queda más hondo, y más oscuro, pegado al metal
  float hondo = max(oroEn(q, 5.2), smoothstep(-46. * M, -10. * M, borde(q)) * .8), sombra = oroEn(q + hacia * 5. * M, 2.8);
  vec3 rojo = piel * brillo * (1. - .3 * hondo) * (1. - .42 * sombra); rojo *= mix(.93, 1.05, ruido(q / (60. * M)));
  // La ventana, reflejada en el esmalte: una franja en diagonal que va con la luz
  float franja = dot(uv - luz, normalize(vec2(1., .55))) + (ruido(q / (150. * M)) - .5) * .05; rojo += vec3(1., .82, .78) * (.07 * smoothstep(.11, .07, abs(franja - .22)) + .04 * smoothstep(.026, .012, abs(franja - .4)));
  float t = length(esquina(q)) / (25. * M), b = borde(q); float tor = smoothstep(1.03, .97, t), met = max(max(smoothstep(.42, .62, oroEn(q, 1.2)), smoothstep(-12. * M, -11. * M, b)), tor);
  vec3 pan = laton(n, q, l);
  // La ranura de cada tornillo, cada una a su aire
  vec2 z = esquina(q); float g = azar(lados(q) + 3.) * 3.1; float ranura = tor * smoothstep(3.6 * M, 2.6 * M, abs(z.x * cos(g) + z.y * sin(g))); pan *= 1. - .72 * ranura;
  rojo *= 1. - .6 * smoothstep(1.5, .9, length(z + hacia * 7. * M) / (25. * M));
  sale = vec4(mix(rojo, pan, met), 1.);
}`

const deEsmalte = h => ({ hierros: h, letras: ['--letra-titular', '--letra-lisa'], pinta: ESMALTE, base: '--rojo-oscuro' })
export const chapa = nombre => deEsmalte(hierros(reparte(nombre)))
// La misma, en pequeño y sin escudo, para el menú: solo el nombre, en una línea y a lo que quepa, y los tornillos
export const chapita = nombre => deEsmalte((x, alto) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const c = Math.min(150, 760 / mide(nombre)); x.font = `${c}px ${letra('--letra-lisa')}`; x.letterSpacing = `${-.02 * c}px`; x.fillText(nombre, 500, alto / 2 + c * .05) })
