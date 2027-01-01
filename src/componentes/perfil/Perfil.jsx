'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { sitio } from '../../lib/comun/embajadas.js'
import { presenta } from '../../lib/comun/gente.js'
import { cuentas } from '../../lib/comun/panel.js'
import { escribeA } from '../../lib/comun/postales.js'
import { visados } from '../../lib/comun/visados.js'
import { pideTodo, reparte } from '../comun/buzon.js'
import { guarda } from '../comun/guarda.js'
import { inclina } from '../comun/inclina.js'
import { trae } from '../comun/participa.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { HasAbierto } from '../embajadas/HasAbierto.jsx'
import { Dnia } from '../portada/Dnia.jsx'
import { NOTAS, useLista } from '../portada/useLista.jsx'
import { Buzon } from './Buzon.jsx'
import { Cifras } from './Cifras.jsx'
import { Obra } from './Obra.jsx'
import { Paginas } from './Paginas.jsx'
import { ParaX } from './ParaX.jsx'
import { Pasaporte } from './Pasaporte.jsx'
import { Tramites } from './Tramites.jsx'
import { Visados } from './Visados.jsx'
import css from './perfil.module.css'

// Tu página, que es la primera de las tuyas: la otra es el despacho. Lleva el buzón, el pasaporte, tus cifras, lo que has presentado y los trámites. ajena: la de otra persona, en /u/arroba-código, que es solo su pasaporte y lo que ha presentado
// El pasaporte lleva el DNIA en una página y, en la otra, un visado por cada cosa que se ha hecho
export function Perfil({ ajena = null }) {
  const lista = useLista(ajena), { r, otra, conocida, sabe } = lista, g = r ?? otra, propio = !!r, lienzo = useRef(null)
  const [todo, ponTodo] = useState({}), [falla, ponFalla] = useState(false), conX = !!r?.j
  const pide = () => { ponFalla(false); (propio ? pideTodo(conX) : Promise.all(['concursos', 'ideas', 'mapa'].map(que => trae(que))).then(l => Object.assign({}, ...l))).then(ponTodo, () => ponFalla(true)) }
  useEffect(() => { if (g && sabe) pide() }, [g?.a, conX, sabe])
  const c = useMemo(() => propio && todo.gente ? cuentas(todo) : null, [propio, todo]); useEffect(() => { if (c) reparte(r, todo) }, [c, r])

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
    <p>Tus tuits deciden tu cargo, y cada cosa que haces en el país deja un sello.</p>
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
        {g && !propio && (conocida || presenta(g, todo.gente)) && <div className={css.acciones}>{conocida && <Link className="boton" href={escribeA(g.a)}>Mandarle una postal</Link>}{presenta(g, todo.gente) && <a className="boton hueco" href={presenta(g, todo.gente)} target="_blank" rel="noopener">Presentar en X</a>}</div>}
        {propio && r.sitio && <div className={css.acciones}><a className="boton" href="#sitio">Decir dónde vives</a></div>}
        {propio && <Paginas />}
      </Cabecera>
      <div className={css.cuerpo}>
        {propio && <><p role="status" className={css.dicho}>{lista.dicho}</p><HasAbierto e={lista.recien} /><Buzon g={r} falla={falla} pide={pide} /></>}
        <div className={css.libro} id={propio ? 'pasaporte' : undefined}><Pasaporte abierto={!!g} n={g?.n} solicita={solicita} izquierda={pagina} derecha={g && <>
          <h2>Visados</h2>
          <Visados l={visados(g, todo, propio)} a={g.a} />
          {falla && <p className={css.falla} role="status">No se ha podido cargar todo lo que {propio ? 'has' : 'ha'} hecho. <button className="enlace" type="button" onClick={pide}>Probar otra vez</button></p>}
        </>} /></div>
        {g && !propio && <div className={css.aparte}>{!conocida && <div className={css.pide}>{solicita}</div>}<Obra g={g} todo={todo} /></div>}
      </div>
      {propio && <div className={css.partes}>
        <div className={c || falla ? undefined : css.contando}>{c && <Cifras g={r} c={c} concursos={todo.concursos} />}</div>
        <ParaX d={lista.d} />
        <Obra g={g} propio falla={falla} todo={todo} />
        <Tramites lista={lista} />
      </div>}
    </main>
  )
}
