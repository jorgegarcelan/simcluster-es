import { CAMPO, CORONA, GRUESO, LLAVES, NODOS, PUERTA, RED } from '../../lib/comun/escudo.js'
import { color } from './color.js'

// Una tapa de piel con grano y los hierros dorados encima, o la chapa de una embajada. Primero se dibuja lo que va en oro, en blanco sobre nada, y con ese dibujo se calcula dónde está hundida la piel, o dónde sobresale el metal, y cómo le da la luz

export const ANCHO = 1000 // el dibujo mide mil de ancho, y de alto lo que haga falta
export const letra = n => getComputedStyle(document.documentElement).getPropertyValue(n) || 'serif'
export const letras = l => Promise.all(l.map(n => document.fonts.load(`40px ${letra(n)}`, 'aÑ')))
export const quita = (x, f) => { x.save(); x.globalCompositeOperation = 'destination-out'; f(); x.restore() }
// El escudo, con el centro en a, b. e: a qué escala, si sin escalar mide 200
export function doraEscudo(x, a, b, e) {
  x.save(); x.translate(a - 100 * e, b - 100 * e); x.scale(e, e); for (const d of [LLAVES, CORONA, CAMPO]) x.fill(new Path2D(d))
  quita(x, () => { x.lineJoin = 'round'; x.lineWidth = GRUESO; x.stroke(new Path2D(RED)); for (const d of [PUERTA, NODOS]) x.fill(new Path2D(d)) }); x.restore()
}

// ---------- La luz
const VERTICE = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`
// El grano del cuero, que también lo usa la cartera
export const GRANO = `vec2 azar(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i).x, azar(i + vec2(1, 0)).x, f.x), mix(azar(i + vec2(0, 1)).x, azar(i + vec2(1, 1)).x, f.x), f.y); }
// El grano: celdas de tamaño desigual, hinchadas y separadas por surcos
float grano(vec2 p) {
  vec2 i = floor(p), f = fract(p); float a = 8., b = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), d = g + azar(i + g) * .92 - f; float r = dot(d, d); if (r < a) { b = a; a = r; } else if (r < b) b = r; }
  return smoothstep(.02, .42, sqrt(b) - sqrt(a));
}
`
const PIEL = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D oro; uniform vec2 mide; uniform vec2 luz; uniform vec3 piel, metal; uniform float surco, fino; out vec4 sale; // mide: lo que ocupa, en px
${GRANO}float dorado(vec2 q) { return texture(oro, q / mide).a; }
float altura(vec2 q) {
  float o = smoothstep(.25, .75, textureLod(oro, q / mide, 1.6).a), g = grano(q * fino / 4.1 + 1.6 * ruido(q * fino / 23.)) * .72 + grano(q * fino / 1.9) * .28;
  float cajo = q.x / mide.x; cajo = surco * exp(-pow((cajo - .058) * 46., 2.)); // el surco por donde dobla
  float filo = min(min(q.x, mide.x - q.x), min(q.y, mide.y - q.y));
  return g * .95 * (1. - o * .8) - o * 1.5 + ruido(q / 90.) * 3. - cajo * 5. - 7. * exp(-filo * .34);
}
void main() {
  vec2 q = uv * mide; float e = .8, h = altura(q); vec3 n = normalize(vec3((altura(q - vec2(e, 0.)) - altura(q + vec2(e, 0.))), (altura(q - vec2(0., e)) - altura(q + vec2(0., e))), 2. * e));
  vec3 l = normalize(vec3(luz * mide - q, mide.x * .62)), v = vec3(0., 0., 1.), m = normalize(l + v); float da = max(0., dot(n, l)), brilla = max(0., dot(n, m));
  float gasto = ruido(q / 34.) * .6 + ruido(q / 7.) * .4, filo = min(min(q.x, mide.x - q.x), min(q.y, mide.y - q.y));
  vec3 cuero = piel * (.34 + .95 * da) * mix(.84, 1.12, ruido(q / 60.)); cuero *= mix(.62, 1., smoothstep(-1.6, 1.2, h - ruido(q / 90.) * 3.)); cuero += vec3(1., .86, .76) * (pow(brilla, 26.) * .16 + pow(brilla, 5.) * .035);
  cuero = mix(cuero, cuero * 1.3 + vec3(.05, .025, .01), smoothstep(9., 0., filo) * smoothstep(.4, .7, gasto)); // los cantos, rozados
  float o = smoothstep(.3, .62, dorado(q)) * (1. - .55 * smoothstep(.66, .8, gasto)); // al oro le faltan trozos
  vec3 pan = metal * (.42 + .62 * da) + vec3(1., .93, .74) * (pow(brilla, 60.) * .85 + pow(brilla, 9.) * .3); pan *= mix(.86, 1.08, ruido(q / 3.));
  sale = vec4(mix(cuero, pan, o), 1.);
}`
const partes = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)

// El navegador deja abrir pocos lienzos de WebGL a la vez, y en /embajadas hay una chapa por país: se pinta todo en uno solo, que no se ve, y se copia
let taller = null
function abre() {
  if (taller && !taller.gl.isContextLost()) return taller
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return null
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  return taller = { cv, gl, programas: new Map() }
}
function programa({ gl, programas }, pinta) {
  if (programas.has(pinta)) return programas.get(pinta)
  let pr = gl.createProgram(); for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, pinta]]) { const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); gl.attachShader(pr, s) }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('No se puede pintar:', gl.getProgramInfoLog(pr)); pr = null }
  programas.set(pinta, pr); return pr
}

// Pinta una tapa en ese lienzo. hierros(x, alto): lo que va en oro. pinta: cómo le da la luz al material, que si no se dice es piel. base: de qué color es. surco: si dobla por la izquierda, como la de un libro gordo. fino: cuánto más menudo es el grano. recorta: que solo se vea donde hay dibujo, para lo que no es un rectángulo. Devuelve { luz(x, y), para }: por dónde está la luz, en partes de la tapa. Si el navegador no tiene WebGL2, sale lisa, con lo dorado encima
export function encuaderna(cv, { hierros, pinta = PIEL, base = '--piel', surco = 0, fino = 1, recorta = false }) {
  const w = cv.clientWidth, h = cv.clientHeight, e = Math.min(devicePixelRatio || 1, 2), alto = Math.round(ANCHO * h / w), dibujo = document.createElement('canvas'), k = 1.6; dibujo.width = ANCHO * k; dibujo.height = alto * k
  const x = dibujo.getContext('2d'); x.scale(k, k); hierros(x, alto); cv.width = Math.round(w * e); cv.height = Math.round(h * e)
  const y = cv.getContext('2d'), t = abre(), pr = t && programa(t, pinta), nada = { luz() {}, para() {} }; if (!y) return nada
  const perfila = () => { y.globalCompositeOperation = 'destination-in'; y.drawImage(dibujo, 0, 0, cv.width, cv.height); y.globalCompositeOperation = 'source-over' }
  if (!pr && recorta) { // aquí lo que es oro o latón lo dice el color, no que haya dibujo
    const d = x.getImageData(0, 0, dibujo.width, dibujo.height), p = d.data, [cuero, pan] = [base, '--oro'].map(c => partes(color(c)))
    for (let i = 0; i < p.length; i += 4) { const c = (p[i] > 127) !== (p[i + 1] > 127) ? pan : cuero; for (let j = 0; j < 3; j++) p[i + j] = c[j] * 255 }
    x.putImageData(d, 0, 0); y.drawImage(dibujo, 0, 0, cv.width, cv.height); return nada
  }
  if (!pr) { x.globalCompositeOperation = 'source-in'; x.fillStyle = color('--oro'); x.fillRect(0, 0, ANCHO, alto); y.fillStyle = color(base); y.fillRect(0, 0, cv.width, cv.height); y.drawImage(dibujo, 0, 0, cv.width, cv.height); return nada }
  const { gl } = t, oro = gl.createTexture(), tono = [base, '--oro'].map(c => partes(color(c)))
  gl.bindTexture(gl.TEXTURE_2D, oro); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dibujo); gl.generateMipmap(gl.TEXTURE_2D)
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v)
  const luz = (a, b) => {
    if (gl.isContextLost()) return // se queda como estaba
    if (t.cv.width < cv.width) t.cv.width = cv.width; if (t.cv.height < cv.height) t.cv.height = cv.height
    const u = n => gl.getUniformLocation(pr, n), p = gl.getAttribLocation(pr, 'p')
    gl.useProgram(pr); gl.viewport(0, 0, cv.width, cv.height); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, oro)
    gl.uniform2f(u('mide'), w, h); gl.uniform3fv(u('piel'), tono[0]); gl.uniform3fv(u('metal'), tono[1]); gl.uniform1f(u('surco'), surco); gl.uniform1f(u('fino'), fino); gl.uniform2f(u('luz'), a, b)
    gl.drawArrays(gl.TRIANGLES, 0, 3); y.drawImage(t.cv, 0, t.cv.height - cv.height, cv.width, cv.height, 0, 0, cv.width, cv.height); if (recorta) perfila()
  }
  return { luz, para: () => gl.deleteTexture(oro) }
}
