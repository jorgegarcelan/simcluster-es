import { Escudo } from '../diseno/Escudo.jsx'
import css from './boletin.module.css'

const entero = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' })

// Lo alto del BOS: el escudo, el nombre, la sigla y la banda con el número y la fecha. Va dentro de un .numero. n: el número. t: de qué día. titular: h1 en su página, y h2 en la portada
export function Mancheta({ n, t, titular: T = 'h1' }) {
  const dia = entero.format(new Date(t))
  return (
    <header>
      <Escudo hueco="var(--fondo)" />
      <T className={css.titulo}>Boletín Oficial <span>del Simcluster</span></T>
      <p className={css.sigla}>BOS</p>
      <div className={css.fecha}><p><b>Núm. {n}</b></p><p><time dateTime={t}>{dia[0].toUpperCase() + dia.slice(1)}</time></p></div>
    </header>
  )
}
