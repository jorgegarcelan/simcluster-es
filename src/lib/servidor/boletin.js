// Los datos de un número del Boletín Oficial. Todo es ya público: es lo que contestan /api/panel, /api/ideas y /api/concursos
import { cache } from 'react'
import { elNumero, salieron } from '../comun/boletin.js'
import { numero } from '../comun/panel.js'
import { concursos } from './concursos.js'
import { ideas } from './ideas.js'
import { enPanel } from './lista.js'

// n: cuál, o el de hoy si no se dice
export const lee = cache(async n => {
  const ahora = Date.now(), ultimo = numero(ahora), [{ gente, embajadas }, l, c] = await Promise.all([enPanel(), ideas(), concursos()])
  return { x: elNumero(n ?? ultimo, { gente, embajadas, ideas: l, concursos: c }, ahora), salio: salieron(gente), ultimo }
})
