'use client'
import Link from 'next/link'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { Retrato } from '../../componentes/espera/Retrato.jsx'
import { mismaArroba } from '../../componentes/espera/sesion.js'
import { Filtros, Manejo, Proponer } from '../piezas.jsx'
import { dia, useIdea, useIdeas } from '../useIdeas.js'
import { Cabecera, Pie, Roseta } from './Barra.jsx'
import css from './ideas.module.css'

export function Ideas() {
  const d = useIdeas('/v3/ideas'), { g, dentro } = d
  return (
    <>
      <Cabecera que="Ideas" titulo="Ideas para el país" />
      <main className={css.papel}>
        <Roseta clase={css.roseta} k={37} d={.2} />
        <div className={css.pagina}>
          <div className={css.lado}>
            <p className={css.entrada}>Di qué falta, qué sobra o qué harías en una etapa de la <Link href="/hoja-de-ruta">hoja de ruta</Link>. Las ideas que te gusten se firman.</p>
            {g !== undefined && (dentro ? <Proponer key={d.etapa} etapa={d.etapa} propone={d.propone} css={css} /> : <div className={css.entra}>
              <a className="boton" href="/api/x">Entrar con X</a>
              <p>{g ? 'Entra con X para sellar tu DNIA. Después puedes proponer y firmar.' : 'Hace falta para proponer y para firmar.'}</p>
            </div>)}
            <Filtros i={d} css={css} />
          </div>
          <section aria-label="Ideas">
            <p role="status" className={css.estado}>{d.estado}</p>
            {d.falla && <button className="enlace" type="button" onClick={d.trae}>Probar otra vez</button>}
            <ul className={css.ideas}>{d.l.map(i => <Idea key={i.id} i={i} yo={dentro ? g.a : null} modera={!!d.todo.modera} firma={d.firma} retira={d.retira} />)}</ul>
          </section>
        </div>
      </main>
      <Pie pagina="IDEAS PARA EL PAIS" />
    </>
  )
}

// Un pliego: lo que se pide, quién lo pide, y las firmas con su sello
function Idea({ i, yo, modera, firma, retira }) {
  const h = useIdea(), mas = i.firmas - i.ultimas.length, quien = <><Retrato de={i} width="64" height="80" loading="lazy" /><span><b>@{i.a}</b>{i.k && <span>{i.k}</span>}</span></>
  return (
    <li id={i.id} tabIndex={-1}>
      <div className={css.autor}>
        {i.ver ? <Link href={i.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}
      </div>
      <p className={css.texto}>{i.texto}</p>
      <dl className={css.campos}><div><dt>Etapa</dt><dd>{ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA}</dd></div><div><dt>Fecha</dt><dd><time dateTime={i.t}>{dia.format(new Date(i.t))}</time></dd></div></dl>
      <div className={css.pliego}>
        <p className={css.firmas}>{i.ultimas.map(a => <span key={a} className={mismaArroba(a, yo) ? css.tuya : ''}>{a}</span>)}{mas > 0 && <small>y {mas} más</small>}</p>
        <p className={css.sello}><b>{i.firmas}</b> {i.firmas === 1 ? 'firma' : 'firmas'}</p>
      </div>
      <Manejo {...{ i, yo, modera, firma, retira, h }} clase={css.firmar} />
      <p role="status" className={css.dice}>{h.dice}</p>
    </li>
  )
}
