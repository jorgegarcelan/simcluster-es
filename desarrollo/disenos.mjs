// Los diseños de moneda, de billetes y de DNIA que presenta la gente inventada. Se dibujan al arrancar, para no tener imágenes en el repositorio
import { join } from 'node:path'
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas'

for (const [f, nombre] of [['special-gothic-expanded-one-latin-400-normal', 'De Pega Titular'], ['special-gothic-latin-700-normal', 'De Pega Texto']]) GlobalFonts.registerFromPath(join(process.cwd(), 'src/lib/servidor/fuentes', `${f}.woff2`), nombre)
const TAU = Math.PI * 2, NEGRO = '#1c1a22', CREMA = '#f7f1e1'

// ---------- Lo justo para dibujar
const pinta = (x, color, d) => { x.fillStyle = color; x.fill(new Path2D(d)) }
const raya = (x, color, grueso, d) => { x.strokeStyle = color; x.lineWidth = grueso; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)) }
const bola = (x, color, a, b, r) => { x.fillStyle = color; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill() }
const dentro = (x, d, f) => { x.save(); x.clip(new Path2D(d)); f(); x.restore() }
const letra = (x, t, a, b, s, color, { al = 'left', f = 'Titular' } = {}) => { x.font = `${s}px "De Pega ${f}"`; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillStyle = color; x.fillText(t, a, b) }
const arcos = (x, color, grueso, a, b, de, hasta, paso) => { x.strokeStyle = color; x.lineWidth = grueso; for (let r = de; r <= hasta; r += paso) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.stroke() } }

// ---------- Las aves, en un cuadro de 600 × 600 y mirando a la izquierda
const AVES = {
  gorrion(x) {
    pinta(x, '#8d5a34', 'M300 210C420 190 500 270 520 400L596 520L540 536L470 450C420 500 330 512 270 480C200 440 190 330 220 280Z')
    pinta(x, '#e9dcc6', 'M222 290C190 350 210 450 290 486C360 512 420 480 440 440C380 440 300 400 270 300Z')
    const ala = 'M300 270C400 262 480 320 520 440C440 440 330 420 300 270Z'; pinta(x, '#5d3820', ala); dentro(x, ala, () => { for (let i = 0; i < 6; i++) raya(x, '#d9a86c', 9, `M${318 + i * 34} 250C${340 + i * 34} 330 ${380 + i * 34} 390 ${440 + i * 34} 450`) })
    bola(x, '#e9dcc6', 250, 226, 84); pinta(x, '#8a8f98', 'M168 216C172 150 214 124 262 128C322 134 346 184 334 236C300 176 230 170 168 216Z'); pinta(x, NEGRO, 'M178 232C198 240 210 262 206 306C226 322 262 318 276 296C264 262 236 236 178 232Z'); pinta(x, NEGRO, 'M178 206L112 226L180 244Z'); bola(x, NEGRO, 224, 208, 12); bola(x, '#fff', 220, 204, 4)
    raya(x, NEGRO, 9, 'M320 498V560M370 500V560')
  },
  abubilla(x) {
    for (let i = 0; i < 8; i++) { x.save(); x.translate(262, 210); x.rotate(-1.25 + i * .27); pinta(x, '#e58a4e', 'M-15 0C-24 -70 -20 -130 0 -168C20 -130 24 -70 15 0Z'); pinta(x, NEGRO, 'M-19 -128C-14 -150 -8 -160 0 -172C8 -160 14 -150 19 -128Z'); x.restore() }
    pinta(x, '#e58a4e', 'M220 180C290 150 340 190 340 260C420 300 470 380 480 470L400 500C300 500 230 420 226 300C190 270 190 210 220 180Z'); raya(x, NEGRO, 15, 'M212 216C160 214 100 236 56 284')
    const ala = 'M300 300C420 300 500 400 520 520C430 520 320 460 300 300Z'; pinta(x, NEGRO, ala); dentro(x, ala, () => { for (let i = 0; i < 6; i++) raya(x, CREMA, 15, `M${290 + i * 44} 300L${340 + i * 44} 540`) })
    pinta(x, NEGRO, 'M430 470L560 596L520 600L400 500Z'); bola(x, NEGRO, 254, 214, 12); bola(x, '#fff', 250, 210, 4); raya(x, NEGRO, 9, 'M330 490V566M376 500V566')
  },
  martin(x) {
    pinta(x, '#1470a8', 'M300 190C400 200 470 300 480 420L540 540L470 520L420 470C330 520 240 460 236 340Z'); pinta(x, '#e8772e', 'M240 290C220 380 270 480 380 480C410 440 330 380 310 280Z')
    const ala = 'M310 250C410 260 480 350 500 480C410 470 320 400 310 250Z'; pinta(x, '#0c4a78', ala); dentro(x, ala, () => { for (let i = 0; i < 40; i++) bola(x, '#4cc3dc', 316 + (i * 61.8) % 190, 260 + (i * 40.3) % 220, 6) })
    pinta(x, '#1470a8', 'M184 214C190 140 250 110 310 130C370 150 380 220 340 270C290 300 210 290 184 214Z'); for (let i = 0; i < 18; i++) bola(x, '#4cc3dc', 230 + (i * 61.8) % 110, 136 + (i * 23.3) % 60, 5); pinta(x, '#e8772e', 'M196 232C230 220 270 226 300 250C280 280 220 280 196 232Z'); pinta(x, '#fff', 'M300 234C340 226 360 240 352 268C330 284 306 268 300 234Z'); pinta(x, '#fff', 'M196 252C220 284 262 296 292 286C280 312 220 306 196 252Z')
    pinta(x, NEGRO, 'M194 200L20 232L198 246Z'); bola(x, NEGRO, 238, 204, 13); bola(x, '#fff', 234, 199, 4); raya(x, '#d8432f', 11, 'M330 474V530M374 482V530')
  },
  flamenco(x) {
    raya(x, '#e8728a', 11, 'M330 380V640M372 384L430 480L372 560'); pinta(x, '#f29aa8', 'M210 300C240 220 350 200 440 250C500 280 540 330 590 340C530 400 420 420 330 406C250 396 200 360 210 300Z')
    const ala = 'M280 280C360 230 470 270 590 340C500 380 340 390 280 280Z'; pinta(x, '#e8728a', ala); dentro(x, ala, () => { for (let i = 0; i < 7; i++) raya(x, '#c94a68', 7, `M${300 + i * 34} 250C${330 + i * 34} 310 ${380 + i * 34} 350 ${450 + i * 34} 370`) })
    raya(x, '#f29aa8', 44, 'M236 320C150 300 150 210 210 180C270 150 280 70 210 62C186 60 172 74 164 88'); bola(x, '#f29aa8', 190, 84, 36); pinta(x, '#fbe3dc', 'M168 62C130 70 108 100 112 134C136 138 160 124 176 108Z'); pinta(x, NEGRO, 'M116 112C104 130 104 156 122 172C140 160 146 144 142 130Z'); bola(x, NEGRO, 190, 78, 8)
  },
  ciguena(x) {
    raya(x, '#d8432f', 12, 'M330 410V640M378 410V640'); pinta(x, '#fff', 'M200 200C260 190 280 240 300 260C400 240 500 300 560 380C500 440 380 450 300 420C230 390 220 300 200 200Z')
    const ala = 'M320 290C420 270 520 330 610 430C500 450 360 430 320 290Z'; pinta(x, NEGRO, ala); dentro(x, ala, () => { for (let i = 0; i < 6; i++) raya(x, '#5b5966', 5, `M${360 + i * 38} 280C${380 + i * 38} 340 ${420 + i * 38} 400 ${480 + i * 38} 440`) })
    raya(x, '#fff', 58, 'M276 330C200 290 250 200 214 140'); bola(x, '#fff', 206, 126, 48); pinta(x, '#d8432f', 'M172 104L-20 196L176 152Z'); pinta(x, NEGRO, 'M178 116C192 104 212 104 222 116C214 130 194 132 178 116Z'); bola(x, '#fff', 200, 114, 4)
  },
}

// Un billete de la serie: el ave se sale de su círculo, el valor a lo alto y las ondas de fondo
const W = 1600, H = 780
function billete(ave, vale, [fondo, medio, fuerte], nombre) {
  const cv = createCanvas(W, H), x = cv.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, W, H)
  x.strokeStyle = medio; x.lineWidth = 2; for (let k = 0; k < 46; k++) { x.beginPath(); for (let X = 0; X <= W; X += 10) x.lineTo(X, k * 19 - 40 + 34 * Math.sin(X / 170 + k * .16) + 12 * Math.sin(X / 47 - k * .3)); x.stroke() }
  pinta(x, fuerte, `M0 0H${W * .235}C${W * .29} ${H * .3} ${W * .2} ${H * .7} ${W * .25} ${H}H0Z`); bola(x, medio, 870, 400, 318); arcos(x, fuerte, 3, 870, 400, 326, 372, 9); arcos(x, fondo, 2, 870, 400, 30, 310, 14)
  x.save(); x.translate(870 - 330, 400 - 320); x.scale(1.08, 1.08); AVES[ave](x); x.restore()
  x.save(); x.translate(236, 700); x.rotate(-Math.PI / 2); letra(x, vale, 0, 0, 250, fondo); x.restore()
  letra(x, vale, W - 60, 180, 150, fuerte, { al: 'right' }); letra(x, nombre.toUpperCase(), W - 60, 226, 34, fuerte, { al: 'right', f: 'Texto' }); letra(x, 'República', W - 60, H - 92, 34, fuerte, { al: 'right', f: 'Texto' }); letra(x, 'del Simcluster', W - 60, H - 52, 34, fuerte, { al: 'right', f: 'Texto' })
  return cv
}

const enArco = (x, t, r, abajo) => { x.textAlign = 'center'; x.textBaseline = 'middle'; const l = [...t].map(c => x.measureText(c).width + 7), s = abajo ? -1 : 1; let a = s * -Math.PI / 2 - s * l.reduce((p, c) => p + c, 0) / r / 2; for (const [i, c] of [...t].entries()) { a += s * l[i] / r / 2; x.save(); x.rotate(a); x.translate(r, 0); x.rotate(s * Math.PI / 2); x.fillText(c, 0, 0); x.restore(); a += s * l[i] / r / 2 } }
// La moneda de cinco duros, con su agujero. dibuja: lo que lleva alrededor
function agujereada(fondo, [clara, oscura], dibuja) {
  const cv = createCanvas(1200, 1200), x = cv.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 1200, 1200); x.translate(600, 600)
  bola(x, '#00000038', 14, 26, 484); bola(x, clara, 0, 0, 480); for (let r = 0; r < 180; r++) { x.save(); x.rotate(r / 180 * TAU); x.fillStyle = oscura; x.fillRect(458, -3, 22, 6); x.restore() }
  arcos(x, oscura, 5, 0, 0, 446, 446, 9); arcos(x, oscura, 5, 0, 0, 158, 172, 14); x.fillStyle = oscura; dibuja(x, oscura, clara); bola(x, oscura, 0, 0, 152); bola(x, fondo, 6, 10, 146); return cv
}
const cara = (x, oscura) => { x.font = '74px "De Pega Titular"'; enArco(x, 'REPÚBLICA DEL', 376); enArco(x, 'SIMCLUSTER', 376, true); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { x.save(); x.translate(s * (218 + i * 40), 0); x.rotate(Math.PI / 4); x.fillRect(-11, -11, 22, 22); x.restore() } }
const cruz = x => { x.font = '210px "De Pega Titular"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('5', 0, -300); x.font = '92px "De Pega Titular"'; enArco(x, 'DUROS', 350, true); x.font = '40px "De Pega Texto"'; for (const [t, X] of [['2027', -306], ['v1.0', 306]]) x.fillText(t, X, 0) }

// Una perra de perfil, de papel recortado
function perra(fondo, pelo, collar, vale, pie) {
  const cv = createCanvas(1000, 1400), x = cv.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 1000, 1400); x.fillStyle = CREMA; x.fillRect(60, 60, 880, 1280); x.fillStyle = fondo; x.fillRect(84, 84, 832, 1232)
  bola(x, CREMA, 500, 640, 360); x.save(); x.translate(180, 330)
  pinta(x, pelo, 'M150 250C90 262 30 262 6 232C-6 212 10 196 40 190C90 180 130 130 190 104C230 40 262 6 300 0C316 40 312 80 300 112C380 150 420 220 424 320C520 380 580 470 590 620H190C230 540 236 460 214 392C180 372 160 320 150 250Z'); pinta(x, NEGRO, 'M4 214C-6 196 12 184 34 190C44 204 30 224 4 214Z'); bola(x, NEGRO, 170, 176, 13); raya(x, collar, 34, 'M214 392C290 400 370 370 422 306'); bola(x, '#f0c13c', 300, 420, 30); raya(x, NEGRO, 7, 'M30 246C70 252 104 244 128 226'); x.restore()
  letra(x, vale, 500, 1200, 220, CREMA, { al: 'center' }); letra(x, pie, 500, 1274, 44, CREMA, { al: 'center', f: 'Texto' }); letra(x, 'República del Simcluster', 500, 170, 44, CREMA, { al: 'center', f: 'Texto' }); return cv
}

// Un DNIA con los datos de alguien que no existe. adorna: lo que lleva debajo
function carne([fondo, tinta, fuerte], adorna) {
  const cv = createCanvas(1600, 1000), x = cv.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 1600, 1000); adorna(x)
  letra(x, 'República del Simcluster', 90, 150, 62, tinta); letra(x, 'DNIA', 1510, 170, 110, fuerte, { al: 'right' })
  x.fillStyle = fuerte; x.fillRect(90, 250, 360, 460); bola(x, fondo, 270, 420, 88); pinta(x, fondo, 'M120 710C120 580 200 540 270 540C340 540 420 580 420 710Z')
  letra(x, '@ana', 520, 350, 110, tinta); for (const [i, [que, dato]] of [['Número', '000000000T'], ['Cargo', 'Notaria de Cafés Pendientes'], ['Provincia', 'RAMdrid'], ['Válido hasta', 'Que se caiga producción']].entries()) { letra(x, que, 520, 440 + i * 108, 30, fuerte, { f: 'Texto' }); letra(x, dato, 520, 488 + i * 108, 48, tinta, { f: 'Texto' }) }
  return cv
}

// El reverso, que cada cual llena como quiere
function dorso([fondo, tinta, fuerte], titulo, dibuja) {
  const cv = createCanvas(1600, 1000), x = cv.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 1600, 1000); dibuja(x); letra(x, titulo, 90, 170, 84, fuerte); letra(x, 'República del Simcluster', 90, 930, 44, tinta, { f: 'Texto' })
  return cv
}
const BIBLIOTECA = ['#f0e2c0', '#3b2412', '#a3341f'], NOCHE = ['#14122b', '#f4f1ff', '#8fe3c4'], BLANCO = ['#ffffff', '#1c1a22', '#8a8794'], estrellas = x => { for (let i = 0; i < 90; i++) bola(x, '#4b467c', (i * 617) % 1600, (i * 389) % 1000, 3 + i % 4) }

export const DISENOS = {
  biblioteca: () => [carne(BIBLIOTECA, x => { for (let i = 0; i < 9; i++) raya(x, '#d8c597', 4, `M0 ${220 + i * 90}H1600`); letra(x, 'Devolver antes de que se caiga producción', 90, 930, 44, '#a3341f', { f: 'Texto' }) }),
    dorso(BIBLIOTECA, 'Préstamos', x => { for (const [i, t] of ['Un botijo', 'El manual de git', 'Un servidor en Teruel', 'La paciencia'].entries()) { raya(x, '#d8c597', 4, `M90 ${372 + i * 130}H1510`); letra(x, t, 90, 346 + i * 130, 56, '#3b2412', { f: 'Texto' }); letra(x, 'sin devolver', 1510, 346 + i * 130, 48, '#a3341f', { al: 'right', f: 'Texto' }) } })],
  noche: () => [carne(NOCHE, x => { estrellas(x); bola(x, '#f7d774', 1370, 420, 90); bola(x, '#14122b', 1330, 396, 84) }),
    dorso(NOCHE, 'Si lees esto, duerme', x => { estrellas(x); bola(x, '#f7d774', 800, 540, 260); bola(x, '#14122b', 690, 480, 240) })],
  blanco: () => [carne(BLANCO, () => {}), dorso(BLANCO, 'Notas', x => { for (let i = 0; i < 6; i++) raya(x, '#d5d3da', 4, `M90 ${300 + i * 100}H1510`) })],
  aves: () => [['gorrion', '5', ['#e6e4dc', '#c6c2b4', '#4d4a45']], ['abubilla', '10', ['#f7e3d3', '#f0bfa0', '#9c2f1d']], ['martin', '20', ['#dcecef', '#a9d2dc', '#0f4d74']], ['flamenco', '50', ['#fbeadb', '#f7c98f', '#b1530d']], ['ciguena', '100', ['#dfeedd', '#a5d2ac', '#14603c']]].map(([ave, vale, tintas]) => billete(ave, vale, tintas, 'tokens')),
  duros: () => [agujereada('#0f4d74', ['#e6b94a', '#6b4508'], cara), agujereada('#0f4d74', ['#e6b94a', '#6b4508'], cruz)],
  perras: () => [perra('#8c3b1f', '#d98b52', '#14603c', '5', 'Perra chica'), perra('#1f3f7a', '#c9c4b8', '#b81c2c', '10', 'Perra gorda'), perra('#14603c', '#3a2a22', '#f0c13c', '25', 'Perra cara')],
}
