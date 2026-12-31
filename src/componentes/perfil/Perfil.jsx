'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { sitio } from '../../lib/comun/embajadas.js'
import { visados } from '../../lib/comun/visados.js'
import { Avisos } from '../comun/Avisos.jsx'
import { useAvisosAqui } from '../comun/avisos.js'
import { guarda } from '../comun/guarda.js'
import { inclina } from '../comun/inclina.js'
import { trae } from '../comun/participa.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { HasAbierto } from '../embajadas/HasAbierto.jsx'
import { Dnia } from '../portada/Dnia.jsx'
import { NOTAS, useLista } from '../portada/useLista.jsx'
import { Obra } from './Obra.jsx'
import { Pasaporte } from './Pasaporte.jsx'
import { Tramites } from './Tramites.jsx'
import { Visados } from './Visados.jsx'
import css from './perfil.module.css'

// Solo en el tuyo, porque los que salen aquí dejan de contar en la barra. Que falta votar ya lo dicen los huecos
function Nuevos() { return <Avisos l={useAvisosAqui().filter(x => ['votos', 'gana', 'cierra'].includes(x.que))} enlaza className={css.avisos} /> }

// El perfil es un pasaporte: el DNIA en una página y, en la otra, un visado por cada cosa que se ha hecho. ajena: el de otra persona, en /u/arroba-código; sin ella, el tuyo, en /perfil
export function Perfil({ ajena = null }) {
  const lista = useLista(ajena), { r, otra, conocida, sabe } = lista, g = r ?? otra, propio = !!r, lienzo = useRef(null)
  const [todo, ponTodo] = useState({}), [falla, ponFalla] = useState(false), conX = !!r?.j
  const pide = () => { ponFalla(false); Promise.all(['concursos', 'ideas'].map(que => trae(que, conX))).then(l => ponTodo(Object.assign({}, ...l)), () => ponFalla(true)) }
  useEffect(() => { if (g && sabe) pide() }, [g?.a, conX, sabe])

  const pagina = g && <>
    <div className={css.dnia} {...inclina}><div><Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} /></div></div>
    <h2 id="puesto" tabIndex={-1}>{g.k?.[0] ?? 'Sin cargo todavía'}</h2>
    <p className="libro" role={propio ? 'status' : undefined}>{lista.cabeza || (g.k ? `${g.k[1]}.` : '')}</p>
    <div className={css.datos}>
      <dl>
        <div><dt>Número</dt><dd>{g.n}</dd></div>
        {g.p && <div><dt>Vive en</dt><dd><Link href={`/mapa?p=${g.p}`}>{sitio(g.p, g.e)}</Link></dd></div>}
      </dl>
      <div className={css.firma}><Firma a={g.a} /></div>
    </div>
  </>
  const solicita = <div className={css.solicita}>
    <h2>{g ? 'Saca el tuyo' : 'Se saca entrando con X'}</h2>
    <p>Tus tuits deciden tu cargo, y cada cosa que haces en el país deja un sello. En 2027, la gente te dará un ministerio.</p>
    <a id="entra" className="boton" href="/api/x">Entrar con X</a>
    <p role="status" className={lista.avisos.alta?.mal ? 'mal' : ''}>{lista.avisos.alta?.texto}</p>
    <p className={css.nota}>{NOTAS.alta}</p>
  </div>

  return (
    <main className={`mesa ${css.pagina} ${propio ? css.mio : g ? css.otra : css.sin}`}>
      <Cabecera de="nosotros" titulo={g ? `@${g.a}` : 'Tu pasaporte'} dice={g ? undefined : 'El DNIA y un sello por cada cosa que haces en el país'}>
        {propio && !r.sitio && <fieldset className={css.acciones} disabled={lista.ocupado}>
          <button className="boton" type="button" onClick={lista.cuenta}>Contarlo en X</button>
          <button className="boton hueco" type="button" onClick={() => guarda(lienzo.current, `dnia-${r.a}`)}>Guardar el DNIA</button>
        </fieldset>}
      </Cabecera>
      <div className={css.cuerpo}>
        {propio && <><p role="status" className={css.dicho}>{lista.dicho}</p><HasAbierto e={lista.recien} /><Nuevos /></>}
        <Pasaporte abierto={!!g} n={g?.n} solicita={solicita} izquierda={pagina} derecha={g && <>
          <h2>Visados</h2>
          <Visados l={visados(g, todo, propio)} a={g.a} />
          {falla && <p className={css.falla} role="status">No se ha podido cargar todo lo que {propio ? 'has' : 'ha'} hecho. <button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
        </>} />
        {g && !propio && !conocida && <div className={`hoja ${css.pide}`}>{solicita}</div>}
      </div>
      {propio && <Tramites lista={lista} />}
      {g && <Obra g={g} propio={propio} todo={todo} />}
    </main>
  )
}
