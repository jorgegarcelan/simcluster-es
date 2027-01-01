import { useEffect, useRef, useState } from 'react'
import { trae } from '../comun/participa.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Filtros, Titulo, useHaz } from './Cosa.jsx'
import { Hechos, hora } from './Hecho.jsx'
import { Estado } from './useTrae.jsx'
import css from './panel.module.css'

const TIPOS = [['', 'Todo'], ['retiradas', 'Lo retirado'], ['personas', 'Las personas'], ['concursos', 'Los concursos'], ['roles', 'Los roles'], ['web', 'La web']]
const DIA = new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', month: 'long' })

// Qué ha hecho el equipo, de lo más nuevo a lo más viejo y por días. Solo se mira
export function Registro() {
  const [tipo, ponTipo] = useState(''), [busca, ponBusca] = useState(''), [r, ponR] = useState(null), [falla, ponFalla] = useState(null), vez = useRef(0)
  // antes: el id del último que ya se ve, para pedir los siguientes
  const pide = async (antes = '') => {
    const n = ++vez.current, vale = () => n === vez.current; ponFalla(null)
    try { const q = await trae(`administracion/registro?${new URLSearchParams({ tipo, busca, antes })}`); if (vale()) ponR(x => antes ? { ...q, hechos: [...x.hechos, ...q.hechos] } : q) } catch (e) { if (!vale()) return; ponFalla(e); if (!antes) ponR(null) } // si no, quedaría lo de otra búsqueda
  }
  useEffect(() => { const espera = setTimeout(pide, busca ? 250 : 0); return () => clearTimeout(espera) }, [tipo, busca])
  const [recupera, aviso] = useHaz('administracion/ideas', 'PUT', () => pide())
  const dias = Object.entries(Object.groupBy(r?.hechos ?? [], h => DIA.format(new Date(h.t))))
  return <>
    <Cabeza de="estado" titulo="Registro" />
    <Filtros nombre="Arroba o número del DNIA" busca={busca} pon={ponBusca}>
      <Tramos nombre="Qué se ve" opciones={TIPOS} vale={tipo} pon={ponTipo} />
    </Filtros>
    {aviso}
    <section aria-label="Lo que ha pasado">
      <div className={css.tablero}>{dias.map(([dia, l]) => <div key={dia} className={`hoja ${css.papel} ${css.todo} ${css.dia}`}>
        <Titulo icono="dia">{dia.replace(',', '')}</Titulo>
        <Hechos l={l} cuando={hora} recupera={recupera} />
      </div>)}
      {(falla || !dias.length) && <div className={`hoja ${css.papel} ${css.todo}`}><Estado falla={falla} r={r} pide={() => pide()} nada={busca.trim() || tipo ? 'No hay nada así en el registro.' : 'No hay nada apuntado todavía.'} /></div>}</div>
      {r?.mas && !falla && <p className={css.acciones}><button className="boton hueco" type="button" onClick={() => pide(r.hechos.at(-1).id)}>Ver más</button></p>}
    </section>
  </>
}
