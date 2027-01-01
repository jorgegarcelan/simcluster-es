// La cartera del cargo, para Piel, como la que se le entrega a un ministro: el cuerpo, con el asa y las cantoneras, y la solapa, con el escudo y el cargo en oro, que se abre hacia arriba. Van por separado porque la solapa gira
import { mide } from '../diseno/mide.js'
import { doraEscudo, GRANO, letra } from '../diseno/piel.js'

// Lo que mide cada pieza, en milésimas del ancho. El CSS dice lo mismo en cartera.module.css
const ASA = 92, CANTO = 8, VUELTA = 74, CIERRE = 52 // lo que el cierre baja de la solapa

// El cargo, en las líneas en las que salga más grande: { l, c }, con el cuerpo en milésimas del ancho
const ANCHO = 800, ALTO = 250, TOPE = 100, LINEAS = 4
export function parte(cargo) {
  const p = cargo.split(' '), formas = []
  const sigue = (i, l) => { if (i === p.length) return formas.push(l); if (l.length < LINEAS) for (let j = i + 1; j <= p.length; j++) sigue(j, [...l, p.slice(i, j).join(' ')]) }
  sigue(0, []); return formas.map(l => ({ l, c: Math.min(TOPE, ANCHO / Math.max(...l.map(mide)), ALTO / l.length) })).reduce((a, b) => b.c > a.c + .5 ? b : a)
}

// ---------- El dibujo. Cada color dice qué es: negro, cuero; rojo, pan de oro; verde, latón; azul, lo que abulta, y rojo con verde, un agujero en el latón
const ORO = '#f00', LATON = '#0f0', HUECO = '#ff0', azul = v => `rgb(0 0 ${Math.round(255 * v)})`
const suma = (x, f) => { x.save(); x.globalCompositeOperation = 'lighten'; f(); x.restore() }
// Lo redondo por encima: el mismo trazo, cada vez más fino y más alto
const abulta = (x, grueso, traza) => suma(x, () => { x.lineCap = 'round'; x.lineJoin = 'round'; for (let i = 1; i <= 14; i++) { x.lineWidth = grueso * Math.sqrt(1 - ((i - 1) / 14) ** 2); x.strokeStyle = azul(i / 14); x.beginPath(); traza(); x.stroke() } })
const remache = (x, a, b, r) => suma(x, () => { const g = x.createRadialGradient(a, b, 0, a, b, r); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, azul(Math.sqrt(1 - (i / 8) ** 2))); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() })
// Una punta de latón en la esquina a, b, que mira hacia u, v. r: cuánto se redondea la esquina. l: cuánto coge de cada lado
function cantonera(x, a, b, u, v, r, l) {
  x.save(); x.translate(a, b); x.scale(u, v); for (const c of ['#000', LATON]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, l); x.lineTo(0, r); x.arcTo(0, 0, r, 0, r); x.lineTo(l, 0); x.quadraticCurveTo(l * .96, l * .2, l * .62, l * .3); x.quadraticCurveTo(l * .36, l * .36, l * .3, l * .62); x.quadraticCurveTo(l * .2, l * .96, 0, l); x.fill() } x.restore()
  for (const [p, q] of [[.2, .7], [.7, .2], [.26, .26]]) remache(x, a + u * l * p * .78 + u * 4, b + v * l * q * .78 + v * 4, 8)
}
const pespunte = (x, traza) => suma(x, () => { x.strokeStyle = ORO; x.lineWidth = 3.4; x.lineCap = 'round'; x.setLineDash([11, 10]); x.beginPath(); traza(); x.stroke() })

// El cuerpo, desde arriba o solo lo de abajo, que es lo que asoma cuando está abierta
function cuerpo(x, arriba, abajo) {
  const a = CANTO, w = 1000 - 2 * CANTO, r = 46
  x.fillStyle = '#000'; x.beginPath(); x.roundRect(a, arriba, w, abajo - CANTO - arriba, [20, 20, r, r]); x.fill()
  pespunte(x, () => { x.moveTo(a + 24, arriba + 20); x.lineTo(a + 24, abajo - CANTO - 24 - 24); x.arcTo(a + 24, abajo - CANTO - 24, a + 48, abajo - CANTO - 24, 24); x.lineTo(1000 - a - 48, abajo - CANTO - 24); x.arcTo(1000 - a - 24, abajo - CANTO - 24, 1000 - a - 24, abajo - CANTO - 48, 24); x.lineTo(1000 - a - 24, arriba + 20) })
  cantonera(x, a, abajo - CANTO, 1, -1, r, 124); cantonera(x, 1000 - a, abajo - CANTO, -1, -1, r, 124)
}
function asa(x) {
  const traza = () => { x.moveTo(366, ASA + 16); x.bezierCurveTo(366, 44, 388, 30, 430, 30); x.lineTo(570, 30); x.bezierCurveTo(612, 30, 634, 44, 634, ASA + 16) }
  x.save(); x.strokeStyle = '#000'; x.lineWidth = 40; x.beginPath(); traza(); x.stroke(); x.restore(); abulta(x, 40, traza)
  for (const a of [366, 634]) { suma(x, () => { x.fillStyle = LATON; x.beginPath(); x.roundRect(a - 30, ASA - 22, 60, 26, 8); x.fill() }) }
}
function solapa(x, alto) {
  const a = CANTO - 4, b = alto - CIERRE, r = VUELTA, borde = (d, s) => { x.moveTo(a + d, s); x.lineTo(a + d, b - r); x.arcTo(a + d, b - d, a + r, b - d, r - d); x.lineTo(1000 - a - r, b - d); x.arcTo(1000 - a - d, b - d, 1000 - a - d, b - r, r - d); x.lineTo(1000 - a - d, s) }
  x.fillStyle = '#000'; x.beginPath(); borde(0, 24); x.arcTo(1000 - a, 4, 500, 4, 20); x.arcTo(a, 4, a, 24, 20); x.closePath(); x.fill(); pespunte(x, () => borde(22, 26))
  cantonera(x, a, b, 1, -1, r, 132); cantonera(x, 1000 - a, b, -1, -1, r, 132)
}
function cierre(x, b) {
  x.fillStyle = '#000'; x.beginPath(); x.roundRect(440, b - 58, 120, 104, [14, 14, 40, 40]); x.fill()
  suma(x, () => { x.fillStyle = LATON; x.beginPath(); x.roundRect(440, b - 58, 120, 104, [14, 14, 40, 40]); x.fill() }); abulta(x, 18, () => x.roundRect(456, b - 42, 88, 72, [8, 8, 28, 28]))
  x.save(); x.fillStyle = HUECO; x.beginPath(); x.arc(500, b - 12, 11, 0, 7); x.fill(); x.beginPath(); x.roundRect(495, b - 10, 10, 30, 4); x.fill(); x.restore()
}
// El escudo borra lo que tiene debajo para dibujar sus líneas, así que lo dorado va en otro lienzo
function dora(x, alto, cargo) {
  const capa = document.createElement('canvas'), e = x.getTransform().a; capa.width = 1000 * e; capa.height = alto * e
  const y = capa.getContext('2d'); y.scale(e, e); y.fillStyle = y.strokeStyle = ORO; y.textAlign = 'center'; y.textBaseline = 'middle'; y.letterSpacing = '-1px'
  doraEscudo(y, 500, cargo ? 126 : 232, cargo ? .78 : 1.6); y.font = `${cargo ? 30 : 42}px ${letra('--letra-lisa')}`; y.fillText('República del Simcluster', 500, cargo ? 232 : 446)
  if (cargo) { const { l, c } = parte(cargo); y.font = `${c}px ${letra('--letra-titular')}`; l.forEach((t, i) => y.fillText(t, 500, 394 + (i - (l.length - 1) / 2) * c * 1.02)) }
  suma(x, () => x.drawImage(capa, 0, 0, 1000, alto))
}

// ---------- La luz. Como la de la piel, pero con latón, con bultos y con la forma que tenga el dibujo
const PINTA = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D oro; uniform vec2 mide; uniform vec2 luz; uniform vec3 piel, metal; out vec4 sale;
${GRANO}
float M; // cuánto mide una milésima del ancho, en px
vec4 pieza(vec2 q, float n) { vec4 t = textureLod(oro, q / mide, n); return vec4(t.rgb * t.a, t.a); }
float altura(vec2 q) {
  vec4 p = pieza(q, 1.5); float o = smoothstep(.25, .75, p.r), m = smoothstep(.3, .7, pieza(q, 2.6).g), g = grano(q * 1.3 / 4.1 + 1.6 * ruido(q * 1.3 / 23.)) * .72 + grano(q * 1.3 / 1.9) * .28;
  float canto = 1. - smoothstep(.45, 1., pieza(q, 4.6).a);
  return mix(g * .95 * (1. - o * .8) - o * 1.5 + ruido(q / 90.) * 3. - canto * canto * 9. * M * 1.6, 5. * M * m, m) + p.b * 15. * M;
}
vec3 laton(vec3 n, vec2 q, vec3 l) { // una habitación clara por arriba, oscura por abajo y con una ventana donde está la luz
  vec3 r = reflect(vec3(0., 0., -1.), n); float raya = ruido(vec2(q.x / (40. * M), q.y / (1.1 * M))) - .5, da = max(0., dot(r, l)), cielo = smoothstep(-.9, .7, -r.y - r.x * .3);
  return metal * (.4 + .6 * cielo + .16 * pow(da, 3.) + .05 * raya) + vec3(1., .96, .84) * (.5 * pow(da, 24.) + .1 * pow(da, 5.));
}
void main() {
  M = mide.x / 1000.; vec2 q = uv * mide; float e = .8, h = altura(q);
  vec3 n = normalize(vec3(altura(q - vec2(e, 0.)) - altura(q + vec2(e, 0.)), altura(q - vec2(0., e)) - altura(q + vec2(0., e)), 2. * e)), l = normalize(vec3(luz * mide - q, mide.x * .62)), m = normalize(l + vec3(0., 0., 1.));
  float da = max(0., dot(n, l)), brilla = max(0., dot(n, m)), gasto = ruido(q / 34.) * .6 + ruido(q / 7.) * .4; vec4 p = pieza(q, 1.); vec2 hacia = normalize(l.xy + 1e-4);
  vec3 cuero = piel * (.34 + .95 * da) * mix(.84, 1.12, ruido(q / 60.)); cuero += vec3(1., .86, .76) * (pow(brilla, 26.) * .16 + pow(brilla, 5.) * .035);
  float metido = smoothstep(.45, 1., pieza(q, 4.6).a); cuero *= mix(.5, 1., metido); cuero = mix(cuero, cuero * 1.3 + vec3(.05, .025, .01), (1. - metido) * smoothstep(.4, .7, gasto));
  cuero *= 1. - .5 * smoothstep(.2, .8, pieza(q + hacia * 7. * M, 3.).g); // la sombra que deja el latón en el cuero
  float o = smoothstep(.3, .62, p.r) * (1. - .55 * smoothstep(.66, .8, gasto)); // al oro le faltan trozos
  vec3 pan = metal * (.42 + .62 * da) + vec3(1., .93, .74) * (pow(brilla, 60.) * .85 + pow(brilla, 9.) * .3); pan *= mix(.86, 1.08, ruido(q / 3.));
  float met = smoothstep(.42, .62, p.g); vec3 lat = mix(laton(n, q, l), piel * .12, smoothstep(.5, .8, min(p.r, p.g)));
  sale = vec4(mix(mix(cuero, pan, o), lat, met), 1.);
}`
const pieza = hierros => ({ hierros, letras: ['--letra-titular', '--letra-lisa'], pinta: PINTA, recorta: true })

export const CUERPO = pieza((x, alto) => { asa(x); cuerpo(x, ASA, alto) })
export const BAJO = pieza((x, alto) => cuerpo(x, 0, alto))
// Sin cargo, la que hay antes de grabarlo
export const tapa = cargo => pieza((x, alto) => { solapa(x, alto); dora(x, alto, cargo); cierre(x, alto - CIERRE) })
// Por detrás, lisa
export const FORRO = pieza(solapa)
