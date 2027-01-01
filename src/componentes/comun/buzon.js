// Las cartas de cada cual, para la barra y para su página. Las calcula src/lib/comun/buzon.js; aquí se piden los datos y se recuerda, en este navegador, cuáles se han abierto
import { useEffect, useSyncExternalStore } from 'react'
import { cartas, sinAbrir } from '../../lib/comun/buzon.js'
import { cuentas } from '../../lib/comun/panel.js'
import { trae } from './participa.js'
import { mismaArroba } from './sesion.js'

const CADA = 5 * 6e4 // la barra no pregunta más a menudo
let todas = null, de = '', leidas = {}, mirado = 0, foto = { cartas: null, leidas: {}, n: 0, r: null }, sabe = null // sabe: lo último que han contestado las rutas
const oyen = new Set()
// { a: de quién es, l: { carta: su v }, n: cuántas quedaban sin abrir, t: cuándo se contaron }
const lee = () => { try { return JSON.parse(localStorage.buzon) } catch { return {} } }
const guarda = v => { try { localStorage.buzon = JSON.stringify(v) } catch { /* mañana saldrán otra vez sin abrir */ } }
function rehaz() { foto = { cartas: todas, leidas, n: todas ? sinAbrir(todas, leidas).length : foto.n, r: sabe }; if (todas) guarda({ a: de, l: leidas, n: foto.n, t: mirado }); for (const f of oyen) f() }
// Si entra otra persona en este navegador, sus cartas están todas sin abrir
function deQuien(a) { if (mismaArroba(a, de)) return; const g = lee(), suyo = mismaArroba(g.a, a); de = a; todas = null; leidas = suyo && g.l || {}; mirado = suyo && g.t || 0; sabe = null; foto = { cartas: null, leidas, n: suyo && g.n || 0, r: null } }

// g: quién es. r: { gente, embajadas, estrenos, concursos, ideas, postales }, lo que han contestado las rutas
export function reparte(g, r) { deQuien(g.a); sabe = r; todas = cartas(g, cuentas(r), r.concursos, undefined, r.postales); mirado = Date.now(); rehaz() }
export const pideTodo = conX => Promise.all([trae('panel'), trae('concursos', conX), trae('ideas', conX), conX && trae('postales')]).then(l => Object.assign({}, ...l))
// Pide el correo si hace rato que no se mira
export function recoge(g) {
  deQuien(g.a); if (Date.now() - mirado <= CADA) return
  mirado = Date.now(); pideTodo(!!g.j).then(r => { if (mismaArroba(g.a, de)) reparte(g, r) }, () => {})
}
export function abre(l) { leidas = { ...leidas, ...Object.fromEntries(l.map(x => [x.id, x.v])) }; rehaz() }

export const useBuzon = () => useSyncExternalStore(f => { oyen.add(f); return () => oyen.delete(f) }, () => foto, () => foto)
// Cuántas hay sin abrir, para la barra: lo último que se contó y, si hace rato, lo de ahora
export function useSinAbrir(g) {
  const { n } = useBuzon(), a = g?.a
  useEffect(() => {
    if (!a) return; deQuien(a); for (const f of oyen) f(); recoge(g)
  }, [a, g?.j])
  return a ? n : 0
}
