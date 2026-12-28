import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CONCURSOS } from '../../lib/comun/concursos.js'
import css from './portada.module.css'

// Los concursos que siguen abiertos. La página se compila antes de que se cierren, así que la fecha se mira aquí
export function AVotar() {
  const [l, ponL] = useState(CONCURSOS); useEffect(() => { ponL(CONCURSOS.filter(c => Date.now() < +new Date(c.hasta))) }, [])
  return l.length > 0 && <p className={css.avotar}>Ya se vota: {l.map((c, i) => <span key={c.id}>{i > 0 && (i < l.length - 1 ? ', ' : ' y ')}<Link href={`/concursos/${c.id}`}>{c.titulo[0].toLowerCase() + c.titulo.slice(1)}</Link></span>)}.</p>
}
