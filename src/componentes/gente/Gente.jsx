'use client'
import { useEffect, useState } from 'react'
import { FUERA, ruta, sitio } from '../../lib/comun/embajadas.js'
import { cargoDelDia, cuentaCargo, filtra, quienFalta } from '../../lib/comun/gente.js'
import { num } from '../../lib/comun/panel.js'
import { rutaDe } from '../../lib/comun/provincias.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba, refresca, useYo } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Icono } from '../diseno/Icono.jsx'
import panel from '../panel/panel.module.css'
import { Va } from '../panel/piezas.jsx'
import css from './gente.module.css'

const CABEN = 60 // de cada vez. Las demás salen con «Ver más»
const casa = ({ p, e }) => !p ? 'Sin provincia todavía' : <Va a={p !== FUERA ? rutaDe(p) : e ? ruta(e) : '/embajadas'}>{sitio(p, e)}</Va>
const personas = n => n === 1 ? 'Una persona' : `${num(n)} personas`

// Toda la gente del mapa. gente: por orden de llegada
export function Gente({ gente, ahora }) {
  const g = useYo(), soy = x => mismaArroba(x.a, g?.a), [texto, ponTexto] = useState(''), [cual, ponCual] = useState('toda'), [caben, ponCaben] = useState(CABEN); useEffect(() => { refresca() }, [])
  const l = filtra(gente, { texto, cual, yo: g, ahora }), dia = cargoDelDia(gente, ahora), cambia = pon => v => { pon(v); ponCaben(CABEN) }, falta = quienFalta(l, { texto, cual })
  const filtros = [['toda', 'Toda'], ...g?.p ? [['mia', g.p === FUERA ? 'De fuera, como tú' : 'De tu provincia']] : [], ['hoy', 'Ha llegado hoy']]
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera de="pais" titulo="Gente" dice={gente.length ? `${personas(gente.length)} y ni un cargo repetido` : 'Todavía no hay nadie'} />

      {dia && <section className={`${css.deldia} ${soy(dia) ? css.tuya : ''}`} aria-labelledby="deldia">
        <Retrato de={dia} width="120" height="150" />
        <div><h2 id="deldia">El cargo del día</h2><p className={css.cargo}>{dia.k}</p><p><Va a={dia.ver}>@{dia.a}</Va>, {dia.p ? <>de {casa(dia)}</> : 'sin provincia todavía'}</p></div>
        <Va a={cuentaCargo(dia, soy(dia))} className="boton hueco">{soy(dia) ? 'Presumir en X' : 'Darle la enhorabuena'}</Va>
      </section>}
      {gente.length > 0 && <>
        <search className={css.busca}>
          <label><span className="oculto">Buscar a alguien</span><Icono de="busca" /><input type="search" value={texto} onChange={e => cambia(ponTexto)(e.target.value)} placeholder="Arroba, cargo o provincia" autoComplete="off" autoCapitalize="off" spellCheck="false" /></label>
          <fieldset className={panel.capas}><legend className="oculto">Qué gente</legend>{filtros.map(([id, dice]) => <label key={id}><input type="radio" name="cual" checked={id === cual} onChange={() => cambia(ponCual)(id)} /><span>{dice}</span></label>)}</fieldset>
        </search>
        <p role="status" className={l.length ? 'oculto' : ''}>{l.length ? personas(l.length) : texto ? 'No sale nadie. Si es un cargo, puede que sea el tuyo.' : cual === 'hoy' ? 'Hoy no ha llegado nadie todavía.' : 'Aquí no vive nadie más.'}</p>
        {falta && <p><Va a={`/citaciones?a=${falta}`} className="boton hueco">Citar a @{falta}</Va></p>}
        <ul className={css.fichas}>{l.slice(0, caben).map(x => (
          <li key={x.a} className={soy(x) ? css.tuya : ''}>
            <Retrato de={x} width="72" height="90" loading="lazy" />
            <div><h2>{x.k ?? <span className="lapiz">Sin cargo todavía</span>}</h2><p><Va a={x.ver} className={css.quien}>@{x.a}</Va></p><p className={css.casa}>{casa(x)}</p></div>
          </li>
        ))}</ul>
        {l.length > caben && <p><button className="boton hueco" type="button" onClick={() => ponCaben(caben + CABEN)}>Ver más</button></p>}
      </>}
    </main>
  )
}
