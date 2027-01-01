'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useYo } from '../comun/sesion.js'
import css from './llamada.module.css'

// Donde no sale: en la ceremonia, en las páginas que ya llevan a ella y en la administración
const CALLA = /^\/($|jura|que-es|panel|perfil|u\/|administracion)/
const visto = v => { try { if (v) localStorage.llamada = v; return localStorage.llamada } catch { /* saldrá otra vez */ } }

// La tira que lleva a la toma de posesión desde cualquier otra página: a quien llega por un enlace y no sabe qué es esto, y a quien ya tenía cargo y no lo ha jurado. Se quita y no vuelve a salir por lo mismo
export function Llamada() {
  const ruta = usePathname(), g = useYo(), [fuera, ponFuera] = useState(''), cual = g === null ? 'nadie' : g?.j && g.k && !g.sitio && !g.jura ? 'jura' : null
  if (!cual || CALLA.test(ruta) || fuera === cual || visto() === cual) return null
  const [titulo, dice, verbo] = cual === 'nadie' ? ['Aquí hay un cargo para ti', 'Sale de tus tuits, y se jura.', 'Ver cómo'] : ['Te falta jurar el cargo', 'Lo tienes, pero no has tomado posesión.', 'Jurar']
  return (
    <aside className={css.llamada} aria-label="Toma de posesión">
      <p><b>{titulo}</b> {dice}</p>
      <Link className="boton" href="/jura">{verbo}</Link>
      <button type="button" className={css.quita} onClick={() => { ponFuera(cual); visto(cual) }} aria-label="Ahora no"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" /></svg></button>
    </aside>
  )
}
