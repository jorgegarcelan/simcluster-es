import { color } from '../diseno/color.js'

// La tapa de la Constitución: piel con grano y los hierros dorados encima. Primero se dibuja lo que va en oro, en blanco sobre nada, y con ese dibujo se calcula dónde está hundida la piel y cómo le da la luz

const TAU = Math.PI * 2, ANCHO = 1000 // el dibujo mide mil de ancho, y de alto lo que haga falta
const ESCUDO = ['M50 40C32 40 40 64 40 80C40 93 34 99 22 101C34 103 40 109 40 122C40 138 32 162 50 162M150 40C168 40 160 64 160 80C160 93 166 99 178 101C166 103 160 109 160 122C160 138 168 162 150 162', 'M68 50V32H79V40H91V26H109V40H121V32H132V50ZM66 58H134V108C134 136 116 152 100 160C84 152 66 136 66 108Z', 'M100 106L100 76M100 106L79 88M100 106L121 88M100 106L84 126M100 106L117 124M79 88L100 76L121 88M84 126L100 143L117 124']

// ---------- Los hierros, que son los sellos con los que se dora. Todos salen del origen y miran hacia la derecha
const en = (x, a, b, giro, f) => { x.save(); x.translate(a, b); x.rotate(giro); f(); x.restore() }
const quita = (x, f) => { x.save(); x.globalCompositeOperation = 'destination-out'; f(); x.restore() }
function hoja(x, giro, l, a) { // con su nervio y sus venas sin dorar
  en(x, 0, 0, giro, () => {
    x.beginPath(); x.moveTo(l * .06, 0); x.bezierCurveTo(l * .22, -a, l * .66, -a * .92, l, 0); x.bezierCurveTo(l * .66, a * .92, l * .22, a, l * .06, 0); x.fill()
    quita(x, () => { x.lineWidth = Math.max(1.5, a * .13); x.beginPath(); x.moveTo(l * .1, 0); x.lineTo(l * .84, 0); for (const k of [.34, .5, .66]) for (const s of [-1, 1]) { x.moveTo(l * k, 0); x.lineTo(l * (k + .13), s * a * .5) } x.stroke() })
  })
}
const punto = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill() }
function voluta(x, r, s, grueso) { // una espiral que nace en el origen, con su hojita en el lomo. s: hacia qué lado se enrosca
  let a = 0, b = 0, ang = s * -.75; const n = 60; x.lineCap = 'round'
  for (let i = 0; i < n; i++) { const q = i / n, paso = r * .105 * (1 - q * .86); x.lineWidth = grueso * (1 - q * .4); x.beginPath(); x.moveTo(a, b); ang += s * (.055 + q * .2); a += Math.cos(ang) * paso; b += Math.sin(ang) * paso; x.lineTo(a, b); x.stroke(); if (i === 17) en(x, a, b, ang - s * .9, () => hoja(x, 0, r * .5, r * .1)) }
  punto(x, a, b, grueso * 1.5)
}
function palmeta(x, l, abre = 1.25, hojas = 7) {
  for (let i = 0; i < hojas; i++) { const q = i / (hojas - 1) * 2 - 1; hoja(x, q * abre, l * (1 - .4 * q * q), l * .125) }
  punto(x, l * .05, 0, l * .08); punto(x, l * 1.1, 0, l * .04); for (const s of [-1, 1]) { const g = s * abre * .335; punto(x, Math.cos(g) * l * 1.03, Math.sin(g) * l * 1.03, l * .03) }
}
const signo = (x, r, mas) => { x.lineWidth = r * .5; x.lineCap = 'butt'; x.beginPath(); x.moveTo(-r, 0); x.lineTo(r, 0); if (mas) { x.moveTo(0, -r); x.lineTo(0, r) } x.stroke() }

// La esquina: un ramo que sale en diagonal y se va aplastando por los lados
function esquina(x, l) {
  for (const s of [-1, 1]) {
    en(x, l * .34, s * l * .3, s * .2, () => voluta(x, l * .4, s, l * .03)); en(x, l * .16, s * l * .14, s * .785, () => palmeta(x, l * .62, .5, 5))
    en(x, l * .5, s * l * .56, s * .5, () => palmeta(x, l * .32, 1.1, 5)); en(x, l * .62, s * l * .74, s * .3, () => voluta(x, l * .22, -s, l * .024))
    en(x, l * .82, s * l * .2, s * .12, () => hoja(x, 0, l * .3, l * .045))
  }
  palmeta(x, l * .84, .5, 5); en(x, l * .6, 0, 0, () => palmeta(x, l * .52, 1.05, 7))
}

// Un lado entre dos esquinas: palmetas hombro con hombro, más grandes cuanto más cerca de la esquina. Las unen dos volutas, y entre ellas va un más o un menos
function lado(x, largo, l, giro) {
  const n = Math.max(3, Math.round(largo / (l * 1.3)) | 1), paso = largo / n
  for (let i = 0; i < n; i++) {
    const q = Math.abs((i + .5) / n * 2 - 1), alto = l * (.94 + .42 * q ** 2); en(x, 0, paso * (i + .5), 0, () => { palmeta(x, alto, 1.12, 7); for (const s of [-1, 1]) en(x, l * .02, s * l * .1, s * 1.45, () => voluta(x, l * .3, -s, l * .05)) })
  }
  for (let i = 0; i <= n; i++) { const q = Math.abs(i / n * 2 - 1); en(x, l * (.66 + .3 * q ** 2), paso * i, -giro, () => signo(x, l * .1, i % 2)); en(x, l * .02, paso * i, 0, () => hoja(x, 0, l * (.42 + .26 * q ** 2), l * .1)) }
}

export function hierros(x, alto) {
  const izq = 92, der = ANCHO - 26, arriba = 26, abajo = alto - 26, w = der - izq, h = abajo - arriba; x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = 'round'
  const marco = (m, g) => { x.lineWidth = g; x.strokeRect(izq + m, arriba + m, w - 2 * m, h - 2 * m) }; marco(0, 5); marco(11, 1.8); marco(31, 1.8)
  x.save(); x.lineWidth = 10; x.setLineDash([3.2, 5]); x.strokeRect(izq + 21, arriba + 21, w - 42, h - 42); x.restore()
  x.save(); x.beginPath(); x.rect(izq + 35, arriba + 35, w - 70, h - 70); x.clip()
  const m = 37, c = 186, l = 62
  for (const [a, b, giro] of [[izq + m, arriba + m, Math.PI / 4], [der - m, arriba + m, Math.PI * 3 / 4], [der - m, abajo - m, Math.PI * 5 / 4], [izq + m, abajo - m, Math.PI * 7 / 4]]) en(x, a, b, giro, () => esquina(x, 176))
  en(x, izq + m, arriba + m + c, 0, () => lado(x, h - 2 * m - 2 * c, l, 0)); en(x, der - m, abajo - m - c, Math.PI, () => lado(x, h - 2 * m - 2 * c, l, Math.PI))
  en(x, der - m - c, arriba + m, Math.PI / 2, () => lado(x, w - 2 * m - 2 * c, l, Math.PI / 2)); en(x, izq + m + c, abajo - m, -Math.PI / 2, () => lado(x, w - 2 * m - 2 * c, l, -Math.PI / 2))
  x.restore()

  const cx = (izq + der) / 2, letra = n => getComputedStyle(document.documentElement).getPropertyValue(n) || 'serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'
  x.font = `128px ${letra('--letra-gotica')}`; x.fillText('Constitución', cx, alto * .345)
  x.save(); x.translate(cx - 165, alto * .5 - 165); x.scale(1.65, 1.65); x.lineWidth = 7; x.lineCap = 'round'; x.stroke(new Path2D(ESCUDO[0])); x.fill(new Path2D(ESCUDO[1])); quita(x, () => { x.lineWidth = 4.6; x.stroke(new Path2D(ESCUDO[2])) }); x.restore()
  x.font = `38px ${letra('--letra-libro')}`; x.fillText('de la República', cx, alto * .672); x.fillText('del Simcluster', cx, alto * .672 + 50)
}
export const letrasDeLaTapa = () => Promise.all(['--letra-gotica', '--letra-libro'].map(n => document.fonts.load(`40px ${getComputedStyle(document.documentElement).getPropertyValue(n)}`, 'Constitución')))

// ---------- La luz
const VERTICE = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`
const PIEL = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D oro; uniform vec2 mide; uniform vec2 luz; uniform vec3 piel, metal; out vec4 sale; // mide: lo que ocupa, en px
vec2 azar(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i).x, azar(i + vec2(1, 0)).x, f.x), mix(azar(i + vec2(0, 1)).x, azar(i + vec2(1, 1)).x, f.x), f.y); }
// El grano: celdas de tamaño desigual, hinchadas y separadas por surcos
float grano(vec2 p) {
  vec2 i = floor(p), f = fract(p); float a = 8., b = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), d = g + azar(i + g) * .92 - f; float r = dot(d, d); if (r < a) { b = a; a = r; } else if (r < b) b = r; }
  return smoothstep(.02, .42, sqrt(b) - sqrt(a));
}
float dorado(vec2 q) { return texture(oro, q / mide).a; }
float altura(vec2 q) {
  float o = smoothstep(.25, .75, textureLod(oro, q / mide, 1.6).a), g = grano(q / 4.1 + 1.6 * ruido(q / 23.)) * .72 + grano(q / 1.9) * .28;
  float cajo = q.x / mide.x; cajo = exp(-pow((cajo - .058) * 46., 2.)); // el surco por donde dobla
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

// Pinta la tapa en ese lienzo. Devuelve { luz(x, y), para }: por dónde está la luz, en partes de la tapa. Si el navegador no tiene WebGL2, sale lisa, con lo dorado encima
export function encuaderna(cv) {
  const w = cv.clientWidth, h = cv.clientHeight, e = Math.min(devicePixelRatio || 1, 2), alto = Math.round(ANCHO * h / w), dibujo = document.createElement('canvas'), k = 1.6; dibujo.width = ANCHO * k; dibujo.height = alto * k
  const x = dibujo.getContext('2d'); x.scale(k, k); hierros(x, alto); cv.width = w * e; cv.height = h * e
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false }), lisa = () => { const y = cv.getContext('2d'); if (!y) return; x.globalCompositeOperation = 'source-in'; x.fillStyle = color('--oro'); x.fillRect(0, 0, ANCHO, alto); y.fillStyle = color('--piel'); y.fillRect(0, 0, cv.width, cv.height); y.drawImage(dibujo, 0, 0, cv.width, cv.height) }
  if (!gl) { lisa(); return { luz() {}, para() {} } }
  const pr = gl.createProgram(); for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, PIEL]]) { const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); gl.attachShader(pr, s) }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('La piel no se puede pintar:', gl.getProgramInfoLog(pr)); return { luz() {}, para() {} } }
  gl.useProgram(pr); gl.viewport(0, 0, cv.width, cv.height); const u = n => gl.getUniformLocation(pr, n)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dibujo); gl.generateMipmap(gl.TEXTURE_2D)
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v)
  gl.uniform2f(u('mide'), w, h); gl.uniform3fv(u('piel'), partes(color('--piel'))); gl.uniform3fv(u('metal'), partes(color('--oro'))); const donde = u('luz')
  const luz = (a, b) => { gl.uniform2f(donde, a, b); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  return { luz, para: () => gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
