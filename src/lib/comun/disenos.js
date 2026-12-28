// El diseño de la moneda y del billete, escrito en una línea: «botijo-oro-flor-25-azul-50-8-3-4 Plus ultrathink». Así cabe en una candidatura y nadie sube imágenes
// Lo leen la página, que lo dibuja con dinero.js, y el servidor, que no guarda uno que no se pueda dibujar
import { pega } from './textoDeIdea.js'

// Lo que se elige, y cómo se llama. Las claves se guardan en las candidaturas: se pueden añadir, pero no cambiar
export const PARTES = {
  motivo: { escudo: 'Escudo', columnas: 'Servidores', botijo: 'Botijo', jamon: 'Jamón', cafe: 'Café', gpu: 'Tarjeta gráfica', prompt: 'Terminal', pato: 'Pato de goma' },
  metal: { oro: 'Oro', plata: 'Plata', cobre: 'Cobre', dos: 'Dos metales' },
  forma: { redonda: 'Redonda', flor: 'Flor', doce: 'Doce lados', agujero: 'Con agujero' },
  vale: { 1: '1', 2: '2', 5: '5', 10: '10', 25: '25', 50: '50', 100: '100' },
  tinta: { verde: 'Verde', azul: 'Azul', rojo: 'Rojo', morado: 'Morado', ocre: 'Ocre', negro: 'Negro' },
  billete: { 5: '5', 10: '10', 20: '20', 50: '50', 100: '100', 404: '404', 500: '500', 1000: '1000' },
}
export const ROSETA = { puntas: [3, 24], cruce: [1, 6], hondura: [0, 9] } // de cuánto a cuánto va cada cosa de la roseta
export const LEYENDA = { min: 2, max: 28 }
const ORDEN = [...Object.keys(PARTES), ...Object.keys(ROSETA)]

export const escribe = d => `${ORDEN.map(p => d[p]).join('-')} ${d.leyenda}`
export function lee(texto = '') { // el diseño, o null si no se entiende
  const [, codigo, leyenda] = /^(\S+) ?(.*)$/.exec(texto) ?? [], v = codigo?.split('-') ?? [], d = { leyenda }; if (v.length !== ORDEN.length) return null
  for (const [i, p] of ORDEN.entries()) {
    if (PARTES[p]) { if (!Object.hasOwn(PARTES[p], v[i])) return null; d[p] = v[i] }
    else { const n = +v[i], [min, max] = ROSETA[p]; if (String(n) !== v[i] || !Number.isInteger(n) || n < min || n > max) return null; d[p] = n }
  }
  return d
}
// Qué le pasa, o nada si vale
export const pegaDiseno = texto => { const d = lee(texto); return d ? pega(d.leyenda, LEYENDA) : 'Ese diseño no se entiende. Hazlo otra vez en el taller.' }
// Uno entero a partir de un número: con el mismo número sale siempre el mismo
export function sortea(n) {
  const saca = k => { n = Math.imul(n ^ n >>> 15, 2246822519) + 0x9e3779b9 >>> 0; return (n >>> 8) % k }, d = { leyenda: '' }
  for (const p in PARTES) { const l = Object.keys(PARTES[p]); d[p] = l[saca(l.length)] }
  return { ...d, puntas: 5 + saca(14), cruce: 2 + saca(3), hondura: 2 + saca(6) }
}
// Para quien no lo ve
export const cuentaMoneda = d => `Moneda de ${d.metal === 'dos' ? 'oro y plata' : PARTES.metal[d.metal].toLowerCase()}, ${{ redonda: 'redonda', flor: 'con forma de flor', doce: 'de doce lados', agujero: 'con un agujero' }[d.forma]}. Vale ${d.vale} y lleva ${{ escudo: 'el escudo', columnas: 'dos armarios de servidores', botijo: 'un botijo', jamon: 'un jamón', cafe: 'una taza de café', gpu: 'una tarjeta gráfica', prompt: 'una terminal', pato: 'un pato de goma' }[d.motivo]}`
export const cuentaBillete = (d, a) => `Billete ${{ verde: 'verde', azul: 'azul', rojo: 'rojo', morado: 'morado', ocre: 'ocre', negro: 'negro' }[d.tinta]} de ${d.billete}${a ? `, con la cara de @${a}` : ''}`
