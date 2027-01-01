import { color } from './color.js'

// La bandera ondeando, grabada a línea como la de un billete. La tela es una malla que se mueve; en cada punto, la línea engorda donde hay sombra
const VERTICE = `#version 300 es
precision highp float;
in vec2 p; uniform vec2 lienzo; uniform vec4 caja; uniform float t; uniform vec3 mano; out vec2 uv; out float luz; out float borde;
// Cuánto se acerca la tela en cada punto: nada en el mástil y cada vez más hacia el final
float tela(vec2 q) {
  float s = smoothstep(0., .5, q.x) * .75 + q.x * .45;
  float o = sin(q.x * 9.2 - t * 1.55 + q.y * 1.5) * .5 + sin(q.x * 15.7 - t * 2.3 - q.y * 2.6 + 1.3) * .2 + sin(q.x * 4.1 - t * .8 + q.y * 3.4 + .6) * .42;
  vec2 d = (q - mano.xy) * vec2(1.5, 1.);
  return o * s + mano.z * exp(-dot(d, d) * 16.) * 1.1;
}
vec2 sitio(vec2 q) { float z = tela(q); return vec2(q.x * .985 + z * .02, q.y + z * .07 + q.x * q.x * .02); }
void main() {
  float e = .004, z = tela(p); uv = p;
  float zx = (tela(p + vec2(e, 0.)) - z) / e, zy = (tela(p + vec2(0., e)) - z) / e;
  luz = clamp(.5 + zx * .062 + zy * .075, 0., 1.);
  vec2 q = sitio(p) * caja.zw + caja.xy;
  gl_Position = vec4(q.x / lienzo.x * 2. - 1., 1. - q.y / lienzo.y * 2., -z * .1, 1.);
}`
const TINTA = `#version 300 es
precision highp float;
in vec2 uv; in float luz; uniform sampler2D tela; uniform float lineas, trazo, noche; uniform vec3 papel, rojo, rojo2, verde, verde2, negro; out vec4 sale;
float azar(float n) { return fract(sin(n * 91.7) * 43758.5); }
// Una trama: lo que cubre la tinta cuando la línea mide «gordo» (0 nada, 1 todo)
float trama(float c, float gordo) { float d = abs(fract(c) - .5) * 2., a = fwidth(c) * 1.6; return gordo <= .0 ? 0. : mix(smoothstep(gordo + a, gordo - a, d), gordo, smoothstep(.7, 1.6, a)); }
void main() {
  vec4 c = texture(tela, uv); float blanco = smoothstep(.55, .9, min(c.g, c.b)), oscuro = 1. - smoothstep(.12, .3, max(c.r, c.g));
  float filo = smoothstep(.06, .3, min(textureLod(tela, uv, 3.4).g, textureLod(tela, uv, 3.4).b) - .42) * (1. - blanco); // el escudo y los signos llevan su contorno, para que no se pierdan en la luz
  float s = luz, n = uv.y * lineas, arriba = step(uv.y, .5);
  float gordo = mix(.5, .98, smoothstep(.3, .95, s)) - .22 * smoothstep(.42, .08, s);
  // En la luz, la línea se parte en trazos
  gordo -= .3 * smoothstep(.3, .1, s) * step(.5, fract(uv.x * lineas * .42 + azar(floor(n)) * 3.));
  float cruz = trama(uv.x * lineas * 1.05 + uv.y * lineas * .62, smoothstep(.62, 1.05, s) * .62);
  float enBlanco = trama(n, .62 * smoothstep(.52, 1., s) ) ;
  float cubre = mix(max(trama(n, gordo), cruz), enBlanco, blanco); cubre = max(cubre, max(oscuro, filo));
  // Se graba línea a línea, cada una a su aire
  float va = trazo * 1.5 - azar(floor(n)) * .45; cubre *= smoothstep(va, va - .03, uv.x);
  vec3 tinta = mix(mix(verde, verde2, smoothstep(.55, .95, s)), mix(rojo, rojo2, smoothstep(.55, .95, s)), arriba); tinta = mix(tinta, mix(verde2, rojo2, arriba), blanco); tinta = mix(tinta, negro, oscuro);
  // De noche es al revés: la línea engorda donde da la luz, que entra por la derecha
  if (noche > .5) {
    vec2 d = (uv - vec2(.72, .3)) * vec2(1.2, 1.); float foco = exp(-dot(d, d) * 3.4), L = clamp((1. - s) * (.16 + .92 * foco), 0., 1.), g = clamp(.06 + L * 1.02, 0., .94);
    float c2 = mix(trama(n, g), trama(n, clamp(g + .3, 0., .97)), blanco) * (1. - oscuro) * smoothstep(va, va - .03, uv.x);
    vec3 oscura = mix(verde2, rojo2 * .8, arriba), media = mix(verde * 1.15, rojo * 1.15, arriba), clara = mix(vec3(.78, .93, .84), vec3(1., .80, .74), arriba);
    vec3 t2 = L < .5 ? mix(oscura, media, L * 2.) : mix(media, clara, (L - .5) * 2.); t2 = mix(t2, mix(vec3(.45, .5, .45), vec3(1.), smoothstep(.0, .5, L)), blanco);
    sale = vec4(mix(papel, t2, c2), 1.); return;
  }
  sale = vec4(mix(papel, tinta, cubre), 1.);
}`
const partes = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)

// caja: dónde va la tela dentro del lienzo, [x, y, ancho, alto] en partes del lienzo. Devuelve cómo pararla, o null si el navegador no puede
export function ondea(cv, { caja, quieta, noche, paso = 5.4 }) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null
  const monta = (tipo, texto) => { const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); return s }
  const pr = gl.createProgram(); gl.attachShader(pr, monta(gl.VERTEX_SHADER, VERTICE)); gl.attachShader(pr, monta(gl.FRAGMENT_SHADER, TINTA)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr); const u = n => gl.getUniformLocation(pr, n)
  const NX = 220, NY = 90, puntos = new Float32Array((NX + 1) * (NY + 1) * 2), orden = new Uint16Array(NX * NY * 6); let k = 0
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { puntos[k++] = i / NX; puntos[k++] = j / NY }
  k = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; orden.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6 }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, puntos, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, orden, gl.STATIC_DRAW)
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  for (const [n, h] of Object.entries({ papel: noche ? '--noche' : '--papel', rojo: '--rojo-bandera', rojo2: '--rojo-oscuro', verde: '--verde-bandera', verde2: '--verde-oscuro', negro: '--tinta' })) gl.uniform3fv(u(n), partes(color(h)))
  const donde = { lienzo: u('lienzo'), caja: u('caja'), t: u('t'), mano: u('mano'), lineas: u('lineas'), trazo: u('trazo') }; gl.uniform1f(u('noche'), +!!noche)
  let vivo = true, turno = 0, lista = false, aLaVista = true, empieza = 0, mano = [0, 0, 0], va = [0, 0, 0], sitio = [0, 0, 1, 1]
  const mide = () => {
    const e = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * e; cv.height = h * e; gl.viewport(0, 0, cv.width, cv.height)
    sitio = caja(w, h); gl.uniform2f(donde.lienzo, w, h); gl.uniform4f(donde.caja, ...sitio); gl.uniform1f(donde.lineas, Math.round(sitio[3] / paso))
  }
  const pinta = ahora => {
    turno = 0; if (!vivo || !lista) return
    empieza ||= ahora; const s = (ahora - empieza) / 1000
    mano = mano.map((v, i) => v + (va[i] - v) * .07)
    gl.uniform1f(donde.t, quieta ? 1.1 : s + 1.1); gl.uniform1f(donde.trazo, quieta ? 1 : Math.min(1, 1 - (1 - Math.min(1, s / 1.9)) ** 2)); gl.uniform3f(donde.mano, ...mano)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, orden.length, gl.UNSIGNED_SHORT, 0)
    if (!quieta && aLaVista) turno = requestAnimationFrame(pinta)
  }
  const otra = () => { if (!turno && vivo) turno = requestAnimationFrame(pinta) }
  const dibujo = new Image(); dibujo.onload = () => {
    const c = Object.assign(document.createElement('canvas'), { width: 2100, height: 1400 }); c.getContext('2d').drawImage(dibujo, 0, 0, 2100, 1400)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    lista = true; mide(); otra()
  }; dibujo.src = '/bandera.svg'
  const tamano = new ResizeObserver(() => { if (lista) { mide(); otra() } }); tamano.observe(cv)
  const vista = new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; if (aLaVista) otra() }); vista.observe(cv)
  const mueve = e => { const r = cv.getBoundingClientRect(); va = [(e.clientX - r.left - sitio[0]) / sitio[2], (e.clientY - r.top - sitio[1]) / sitio[3], 1]; if (va[0] < 0 || va[0] > 1 || va[1] < 0 || va[1] > 1) va[2] = 0 }
  if (!quieta) addEventListener('pointermove', mueve, { passive: true })
  return () => { vivo = false; cancelAnimationFrame(turno); tamano.disconnect(); vista.disconnect(); removeEventListener('pointermove', mueve); gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
