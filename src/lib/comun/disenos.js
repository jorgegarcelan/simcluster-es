// Lo que se puede elegir en el taller, donde dibuja su moneda y su billete quien no tiene imágenes que poner. Los pinta dinero.js. Mientras se hace, el diseño se guarda en el navegador escrito en una línea: «botijo-oro-flor-25-8-3-4-azul-pato-rojo-cafe… Plus ultrathink»

// Lo que se elige, y cómo se llama
const MOTIVOS = { escudo: 'Escudo', columnas: 'Servidores', botijo: 'Botijo', jamon: 'Jamón', cafe: 'Café', gpu: 'Tarjeta gráfica', prompt: 'Terminal', pato: 'Pato de goma' }
export const PARTES = {
  motivo: MOTIVOS,
  metal: { oro: 'Oro', plata: 'Plata', cobre: 'Cobre', dos: 'Dos metales' },
  forma: { redonda: 'Redonda', flor: 'Flor', doce: 'Doce lados', agujero: 'Con agujero' },
  vale: { 1: '1', 2: '2', 5: '5', 10: '10', 25: '25', 50: '50', 100: '100' },
  tinta: { verde: 'Verde', azul: 'Azul', rojo: 'Rojo', morado: 'Morado', ocre: 'Ocre', negro: 'Negro' },
  reverso: MOTIVOS, // el dibujo de detrás
}
export const VALORES = ['5', '10', '20', '50', '100', '404', '500', '1000'] // los ocho billetes de la serie. Cada uno tiene su tinta y su reverso, que en el diseño son «tinta5», «reverso5»…
export const ROSETA = { puntas: [3, 24], cruce: [1, 6], hondura: [0, 9] } // de cuánto a cuánto va cada cosa de la roseta
export const LEYENDA = 28 // caracteres que caben
const MONEDA = ['motivo', 'metal', 'forma', 'vale'], ORDEN = [...MONEDA, ...Object.keys(ROSETA), ...VALORES.flatMap(v => [`tinta${v}`, `reverso${v}`])], clase = p => PARTES[p.replace(/\d+$/, '')]
// Una tinta y un dibujo para cada billete, por orden a partir de estos dos. Los dibujos no se repiten
const reparte = (t, r) => { const da = (l, n) => Object.keys(l)[n % Object.keys(l).length]; return Object.fromEntries(VALORES.flatMap((v, i) => [[`tinta${v}`, da(PARTES.tinta, t + i)], [`reverso${v}`, da(MOTIVOS, r + i)]])) }
// Uno de los ocho, como lo quiere dinero.js para dibujarlo
export const delBillete = (d, v) => ({ ...d, billete: v, tinta: d[`tinta${v}`], reverso: d[`reverso${v}`] })

export const escribe = d => `${ORDEN.map(p => d[p]).join('-')} ${d.leyenda}`
export function lee(texto = '') { // el diseño, o null si no se entiende
  const [, codigo, leyenda] = /^(\S+) ?(.*)$/.exec(texto) ?? [], v = codigo?.split('-') ?? [], d = { leyenda }
  if (v.length === 9) { const [tinta, vale] = v.splice(4, 2), s = { ...reparte(0, 0), [`tinta${vale}`]: tinta }; v.push(...ORDEN.slice(v.length).map(p => s[p])) } // los que se empezaron cuando el taller hacía un solo billete
  if (v.length !== ORDEN.length) return null
  for (const [i, p] of ORDEN.entries()) {
    if (clase(p)) { if (!Object.hasOwn(clase(p), v[i])) return null; d[p] = v[i] }
    else { const n = +v[i], [min, max] = ROSETA[p]; if (String(n) !== v[i] || !Number.isInteger(n) || n < min || n > max) return null; d[p] = n }
  }
  return d
}
// El de la moneda con la que se enseña un nombre que no lleva imágenes
export const MUESTRA = { ...reparte(0, 0), motivo: 'columnas', metal: 'oro', forma: 'redonda', vale: '25', puntas: 9, cruce: 3, hondura: 4, leyenda: 'Plus ultrathink' }
// Uno entero a partir de un número: con el mismo número sale siempre el mismo
export function sortea(n) {
  const saca = k => { n = Math.imul(n ^ n >>> 15, 2246822519) + 0x9e3779b9 >>> 0; return (n >>> 8) % k }, d = { leyenda: '' }
  for (const p of MONEDA) { const l = Object.keys(PARTES[p]); d[p] = l[saca(l.length)] }
  return { ...d, puntas: 5 + saca(14), cruce: 2 + saca(3), hondura: 2 + saca(6), ...reparte(saca(6), saca(8)) }
}
// Para quien no lo ve
const LLEVA = { escudo: 'el escudo', columnas: 'dos armarios de servidores', botijo: 'un botijo', jamon: 'un jamón', cafe: 'una taza de café', gpu: 'una tarjeta gráfica', prompt: 'una terminal', pato: 'un pato de goma' }
export const cuentaMoneda = d => `Moneda de ${d.metal === 'dos' ? 'oro y plata' : PARTES.metal[d.metal].toLowerCase()}, ${{ redonda: 'redonda', flor: 'con forma de flor', doce: 'de doce lados', agujero: 'con un agujero' }[d.forma]}. Vale ${d.vale} y lleva ${LLEVA[d.motivo]}`
export const cuentaBillete = (d, a) => `Billete ${{ verde: 'verde', azul: 'azul', rojo: 'rojo', morado: 'morado', ocre: 'ocre', negro: 'negro' }[d.tinta]} de ${d.billete}${a ? `, con la cara de @${a}` : ''}`
export const cuentaReverso = d => `El reverso del billete de ${d.billete}, con ${LLEVA[d.reverso]}`
