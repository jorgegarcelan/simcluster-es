import { useEffect, useRef, useState } from 'react'
import { puede } from '../../lib/comun/equipo.js'
import { trae } from '../comun/participa.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { Hecho } from './Hecho.jsx'
import { Estado } from './useTrae.jsx'
import css from './panel.module.css'

const TIPOS = [['', 'Todo'], ['retiradas', 'Lo retirado'], ['roles', 'Los roles']]
const madrid = mas => new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', ...mas }), DIA = madrid({ weekday: 'long', day: 'numeric', month: 'long' }), HORA = madrid({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

// Qué ha hecho el equipo, de lo más nuevo a lo más viejo y por días. Solo se mira. Quien modera ve lo suyo
export function Registro({ yo }) {
  const todo = puede(yo.rol, 'registro'), [tipo, ponTipo] = useState(''), [busca, ponBusca] = useState(''), [r, ponR] = useState(null), [falla, ponFalla] = useState(null), vez = useRef(0)
  // antes: el id del último que ya se ve, para pedir los siguientes
  const pide = async (antes = '') => {
    const n = ++vez.current, vale = () => n === vez.current; ponFalla(null)
    try { const q = await trae(`administracion/registro?${new URLSearchParams({ tipo, busca, antes })}`); if (vale()) ponR(x => antes ? { ...q, hechos: [...x.hechos, ...q.hechos] } : q) } catch (e) { if (!vale()) return; ponFalla(e); if (!antes) ponR(null) } // si no, quedaría lo de otra búsqueda
  }
  useEffect(() => { const espera = setTimeout(pide, busca ? 250 : 0); return () => clearTimeout(espera) }, [tipo, busca])
  const dias = Object.entries(Object.groupBy(r?.hechos ?? [], h => DIA.format(new Date(h.t))))
  return <>
    <h1>Registro</h1>
    {!todo && <p className={css.fecha}>Lo que has hecho tú. El de todo el equipo lo ven los admins.</p>}
    <div className={css.filtros}>
      <div><label htmlFor="de-quien">Arroba o número del DNIA</label><input id="de-quien" type="text" enterKeyHint="search" autoComplete="off" autoCapitalize="none" spellCheck={false} value={busca} onChange={e => ponBusca(e.target.value)} /></div>
      {todo && <Tramos nombre="Qué se ve" opciones={TIPOS} vale={tipo} pon={ponTipo} />}
    </div>
    <section className={`hoja ${css.papel}`} aria-label="Lo que ha pasado">
      {dias.map(([dia, l]) => <div key={dia} className={css.dia}>
        <h2>{dia.replace(',', '')}</h2>
        <ul className={css.hechos}>{l.map(h => <li key={h.id}><time dateTime={h.t}>{HORA.format(new Date(h.t))}</time><div><p><Hecho h={h} /></p>{h.texto && <blockquote className="libro">{h.texto}</blockquote>}</div></li>)}</ul>
      </div>)}
      {(falla || !dias.length) && <Estado falla={falla} r={r} pide={() => pide()} nada={busca.trim() || tipo ? 'No hay nada así en el registro.' : 'No hay nada apuntado todavía.'} />}
      {r?.mas && !falla && <button className="boton hueco" type="button" onClick={() => pide(r.hechos.at(-1).id)}>Ver más</button>}
    </section>
  </>
}
