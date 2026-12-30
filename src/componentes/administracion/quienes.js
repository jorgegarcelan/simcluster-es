// Quién sale en Personas según lo que se ha elegido. Lo usan la lista, el buscador de ⌘K y la ficha, que pasa de una a la siguiente
import { domicilio } from '../../lib/comun/embajadas.js'
import { esta } from './Cosa.jsx'

export const QUIENES = {
  '': ['Toda la lista', () => true], mapa: ['Salen en el mapa', g => g.m], fuera: ['No salen en el mapa', g => !g.m], sinx: ['No han entrado con X', g => !g.j],
  sincargo: ['No tienen cargo', g => !g.k], sinsitio: ['No tienen provincia', g => !g.p], equipo: ['Llevan la web', g => g.rol],
}
// Por arroba, número, cargo o el sitio donde vive
export const halla = (l, texto) => { const t = texto.trim(); return t ? l.filter(g => String(g.n) === t || esta(t, g.a, g.k, domicilio(g.p, g.e))) : l }
export const enProvincia = (l, p) => p ? l.filter(g => g.p === p) : l
export const filtra = (l, { quienes, provincia, busca = '' }) => halla(enProvincia(l, provincia).filter((QUIENES[quienes] ?? QUIENES[''])[1]), busca)
// La anterior y la siguiente a una, de la última en llegar a la primera. Se busca por su número, y no por el sitio que ocupaba: al ponerle cargo a alguien deja de estar entre quienes no tienen
export const vecinas = (l, n) => [l.findLast(g => g.n > n), l.find(g => g.n < n)]
// Lo elegido, como va en la dirección
export const enDireccion = f => { const l = Object.entries(f).filter(([, v]) => v); return l.length ? `?${new URLSearchParams(l)}` : '' }
