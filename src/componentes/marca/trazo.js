// Las cuentas de la animación de /marca. Son las mismas con las que se ha dibujado Buril: nada de lo que se ve está grabado antes, sale de los contornos de trazos.json
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mas = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k], cruz = (a, b) => a[0] * b[1] - a[1] * b[0]
const uni = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l] }, area = c => c.reduce((s, p, i) => s + (i ? cruz(c[i - 1].slice(-2), p.slice(-2)) : 0), 0)

// Cuánto se estiran los tiradores hacia la esquina: 0 es la letra de partida y 1 sería un pico
export const TENSION = { fuera: .4, dentro: .52 }

// Un contorno es [[x, y], …]: con dos números, una recta hasta ahí; con seis, una curva con sus dos tiradores
export function tensa(contornos, k) {
  const A = contornos.map(area), lado = Math.sign(A.reduce((m, x) => Math.abs(x) > Math.abs(m) ? x : m))
  return contornos.map((c, i) => c.map((p, j) => {
    if (p.length < 6) return p
    const a = c[j - 1].slice(-2), c1 = p.slice(0, 2), c2 = p.slice(2, 4), b = p.slice(4), t = k * (A[i] * lado > 0 ? TENSION.fuera : TENSION.dentro)
    const u = uni(sub(c1, a)), v = uni(sub(c2, b)), w = sub(b, a), d = cruz(u, v); if (Math.abs(d) < .12) return p
    const x = cruz(w, v) / d, y = cruz(w, u) / d, lu = Math.hypot(...sub(c1, a)), lv = Math.hypot(...sub(c2, b)); if (x <= lu || y <= lv) return p
    return [...mas(a, u, lu + (x - lu) * t), ...mas(b, v, lv + (y - lv) * t), ...b]
  }))
}
const n = x => Math.round(x * 10) / 10
export const traza = contornos => contornos.map(c => c.map((p, i) => (i ? p.length < 6 ? 'L' : 'C' : 'M') + p.map(n).join(' ')).join('') + 'Z').join('')
// Los puntos y los tiradores, como los ve quien dibuja la letra
export const puntos = contornos => contornos.flatMap(c => c.slice(1).map(p => `M${p.slice(-2).map(n).join(' ')}h0`)).join('')
export const tiradores = contornos => contornos.flatMap(c => c.map((p, j) => p.length < 6 ? '' : `M${c[j - 1].slice(-2).map(n).join(' ')}L${p.slice(0, 2).map(n).join(' ')}M${p.slice(4).map(n).join(' ')}L${p.slice(2, 4).map(n).join(' ')}`)).join('')

const curva = (b, t) => { while (b.length > 1) b = b.slice(1).map((q, i) => mas(b[i], sub(q, b[i]), t)); return b[0] }
export const orillas = contornos => contornos.flatMap(c => c.slice(1).flatMap((p, j) => { const b = [c[j].slice(-2), ...p.length < 6 ? [p] : [p.slice(0, 2), p.slice(2, 4), p.slice(4)]]; return Array.from({ length: 24 }, (_, i) => curva(b, i / 24)) }))
// Lo que hay de un punto a la orilla más cercana: el radio del círculo que cabe ahí
export const radio = (p, borde) => Math.min(...borde.map(q => Math.hypot(...sub(p, q))))

// El eje de una letra, tramo a tramo: en(s) es el punto que está a s de su principio
export function eje(d) {
  const T = []; let p
  for (const [, op, a] of d.matchAll(/([MLQC])([^MLQC]*)/g)) {
    const v = a.trim().split(/\s+/).map(Number), P = v.flatMap((x, i) => i % 2 ? [] : [[x, v[i + 1]]])
    if (op === 'M') T.push([[P[0], 0]]); else for (let i = 1; i <= 60; i++) { const q = curva([p, ...P], i / 60), [u, l] = T.at(-1).at(-1); T.at(-1).push([q, l + Math.hypot(...sub(q, u))]) }
    p = P.at(-1)
  }
  return T.map(P => ({ tot: P.at(-1)[1], en: s => { const i = Math.max(1, P.findIndex(q => q[1] >= s)), [a, x] = P[i - 1], [b, y] = P[i]; return mas(a, sub(b, a), Math.min(1, Math.max(0, (s - x) / (y - x || 1)))) } }))
}
// La raya, abierta hasta donde ha llegado el buril: engorda por el camino y acaba en punta. En las astas, la punta es la de un obelisco
export function raya({ tot, en }, hasta, ancho, recta) {
  const punta = Math.min(recta ? 95 : 230, tot * .45), A = [], B = []; if (hasta < 4) return ''
  const M = [...new Set([0, punta, tot - punta, ...Array.from({ length: 121 }, (_, i) => hasta * i / 120), hasta])].filter(s => s <= hasta).sort((a, b) => a - b)
  for (const s of M) {
    const q = Math.min(1, s / punta, (tot - s) / punta), g = ancho / 2 * (recta ? q : Math.sin(q * Math.PI / 2)) * Math.min(1, (hasta - s) / 24 + (hasta === tot ? 1 : 0)) + .7
    const u = uni(sub(en(Math.min(tot, s + 4)), en(Math.max(0, s - 4)))), p = en(s); A.push(mas(p, [-u[1], u[0]], g)); B.unshift(mas(p, [u[1], -u[0]], g))
  }
  return `M${[...A, ...B].map(p => p.map(n).join(' ')).join('L')}Z`
}
