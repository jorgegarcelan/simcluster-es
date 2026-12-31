import { doraEscudo, letra } from '../diseno/piel.js'

// La tapa del pasaporte, para Piel: el nombre del país, el escudo y el chip, en oro. Las medidas son las mismas que en pasaporte.module.css, en milésimas del ancho, para que nada salte cuando llega la piel
function hierros(x, alto) {
  x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '-1.5px'
  const pon = (t, y, cuerpo) => { x.font = `${cuerpo}px ${letra('--letra-titular')}`; x.fillText(t, 500, y) }
  pon('República', 190, 76); pon('del Simcluster', 272, 76); doraEscudo(x, 500, alto / 2, 2.4); pon('Pasaporte', alto - 290, 100)
  x.save(); x.translate(450, alto - 190); x.lineWidth = 6; x.stroke(new Path2D('M0 0H100V60H0ZM0 30H30M70 30H100M69 30A19 19 0 1 1 31 30A19 19 0 1 1 69 30')); x.restore()
}
export const TAPA = { hierros, letras: ['--letra-titular'], fino: 1.7 }
