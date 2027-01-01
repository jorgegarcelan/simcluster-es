import { useMemo } from 'react'
import { embajada, enLargo } from '../../lib/comun/embajadas.js'
import { Escudo } from '../diseno/Escudo.jsx'
import { Piel } from '../diseno/Piel.jsx'
import { chapa, medio, reparte } from './chapa.js'
import css from './placa.module.css'

// La placa que va en la puerta. En su página es el título, y en la lista, una más. e: el país. n y t: su número y cuándo se abrió; sin ellos aún no está abierta, y va a lápiz. as: qué título es
// El escudo y el nombre van en relieve, y debajo está lo mismo en plano, por si no se puede pintar. Lo demás va escrito encima
export function Placa({ e, n, t, as: T = 'h2' }) {
  const nombre = embajada(e), { l, cuerpo } = reparte(nombre), tapa = useMemo(() => chapa(nombre), [nombre])
  return (
    <div className={`${css.placa} ${n ? '' : css.falta}`}>
      <div className={css.chapa}>
        <Escudo hueco="var(--fondo)" />
        <T><span>Embajada de la República en</span> <b style={{ '--cuerpo': `${cuerpo}cqw`, '--medio': `${medio(l)}cqw` }}>{l.map((x, i) => <span key={x}>{i > 0 && ' '}{x}</span>)}</b></T>
        {n && <Piel tapa={tapa} cerrada className={css.metal} />}
        <p>{n ? <>N.º {n}, abierta el <time dateTime={t}>{enLargo(t)}</time></> : 'Sin abrir'}</p>
      </div>
    </div>
  )
}
