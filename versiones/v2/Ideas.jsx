'use client'
import Link from 'next/link'
import { ETAPAS, OTRA } from '../../lib/comun/etapas.js'
import { Retrato } from '../../componentes/espera/Retrato.jsx'
import { mismaArroba } from '../../componentes/espera/sesion.js'
import { Filtros, Manejo, Proponer } from '../piezas.jsx'
import { dia, useIdea, useIdeas } from '../useIdeas.js'
import { Pie } from './Barra.jsx'
import css from './ideas.module.css'

export function Ideas() {
  const d = useIdeas('/v2/ideas'), { g, dentro } = d
  return (
    <>
      <main className={css.pagina}>
        <h1>Ideas para el&nbsp;país</h1>
        <div className={css.lado}>
          <p className={css.entrada}>Di qué falta, qué sobra o qué harías en una etapa de la <Link href="/hoja-de-ruta">hoja de ruta</Link>. Las ideas que te gusten se firman.</p>
          {g !== undefined && (dentro ? <Proponer key={d.etapa} etapa={d.etapa} propone={d.propone} css={css} /> : <div className={css.entra}>
            <a className="boton" href="/api/x">Entrar con X</a>
            <p>{g ? 'Entra con X para sellar tu DNIA. Después puedes proponer y firmar.' : 'Hace falta para proponer y para firmar.'}</p>
          </div>)}
        </div>
        <section className={css.lista} aria-label="Ideas">
          <Filtros i={d} css={css} />
          <p role="status" className={css.estado}>{d.estado}</p>
          {d.falla && <button className="enlace" type="button" onClick={d.trae}>Probar otra vez</button>}
          <ul className={css.ideas}>{d.l.map(i => <Idea key={i.id} i={i} yo={dentro ? g.a : null} modera={!!d.todo.modera} firma={d.firma} retira={d.retira} />)}</ul>
        </section>
      </main>
      <Pie />
    </>
  )
}

function Idea({ i, yo, modera, firma, retira }) {
  const h = useIdea(), mas = i.firmas - i.ultimas.length
  const quien = <><Retrato de={i} width="32" height="40" loading="lazy" /><span><b>@{i.a}</b>{i.k && <span>{i.k}</span>}</span></>
  return (
    <li id={i.id} tabIndex={-1}>
      <p className={css.cuenta}><b>{i.firmas}</b> <span>{i.firmas === 1 ? 'firma' : 'firmas'}</span></p>
      <div className={css.pide}>
        <p className={css.texto}>{i.texto}</p>
        {i.firmas > 0 && <p className={css.firmas}>{i.ultimas.map(a => <span key={a} className={mismaArroba(a, yo) ? css.tuya : ''}>{a}</span>)}{mas > 0 && <small>y {mas} más</small>}</p>}
        <p role="status" className={css.dice}>{h.dice}</p>
      </div>
      <div className={css.autor}>
        {i.ver ? <Link href={i.ver} prefetch={false}>{quien}</Link> : <span>{quien}</span>}
        <p>{ETAPAS.find(e => e.id === i.etapa)?.titulo ?? OTRA}<time dateTime={i.t}>{dia.format(new Date(i.t))}</time></p>
      </div>
      <Manejo {...{ i, yo, modera, firma, retira, h }} clase={css.firmar} />
    </li>
  )
}
