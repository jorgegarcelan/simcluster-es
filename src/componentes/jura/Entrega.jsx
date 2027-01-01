import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { embajada, ruta } from '../../lib/comun/embajadas.js'
import { abreEmbajada, cuentaJura, FORMULAS, pasaLaCartera } from '../../lib/comun/jura.js'
import { numero } from '../../lib/comun/panel.js'
import { transita } from '../comun/transita.js'
import { Piel } from '../diseno/Piel.jsx'
import { Placa } from '../embajadas/Placa.jsx'
import { Dnia } from '../portada/Dnia.jsx'
import { PideTuit } from '../portada/Formularios.jsx'
import { Actos } from './Actos.jsx'
import { cartera } from './cartera.js'
import { Titulo } from './Titulo.jsx'
import css from './jura.module.css'

// La cartera: llega sin nombre, se graba el cargo y, al abrirla, dentro está lo que se hace con él. Quien ya ha jurado la encuentra aquí cuando vuelva
export function Entrega({ lista, d, formula }) {
  const { r, entrando, avisos, ocupado } = lista, lienzo = useRef(null), [abierta, ponAbierta] = useState(false), k = r?.k?.[0], tapa = useMemo(() => cartera(k), [k]), abre = () => transita(() => ponAbierta(true))
  const jura = r?.jura, falta = r && !r.sitio && !k && !r.busca && !ocupado, { de } = jura ? pasaLaCartera(r, d.panel?.gente ?? []) : {}
  const suya = jura && r.e && d.panel && (d.panel.embajadas.find(x => x.e === r.e) ?? { n: d.panel.embajadas.length + 1, t: jura[1] }), abrio = jura && abreEmbajada(r) // si la acaba de abrir, lo público todavía no la trae
  const [titulo, dice] = entrando ? ['Un momento', 'Estamos mirando quién eres.']
    : falta ? ['Falta un tuit tuyo', lista.cabeza || 'No hemos podido leer tuits tuyos.']
    : !k ? ['Se está grabando tu cargo', 'Una IA externa está leyendo tuits públicos tuyos. Puede tardar medio minuto.']
    : avisos.jura ? ['No ha constado', avisos.jura.texto]
    : !jura ? ['Consta tu jura', 'Un momento.']
    : abierta ? ['Ya puedes ejercer', `${de ? `Te entrega la cartera @${de.a}. ` : ''}Con el cargo se hacen estas cosas:`]
    : ['Esta es tu cartera', `${r.k[1]}. No la lleva nadie más.`]
  return (
    <section className={css.entrega} data-abierta={abierta || undefined}>
      <Titulo>{titulo}</Titulo>
      <p role="status">{dice}</p>
      {falta ? <PideTuit lista={lista} /> : <div className={css.cartera}>
        {abierta && <div className={css.dentro}>
          <Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} />
          <Actos d={d} className={css.actos} />
        </div>}
        <button type="button" className={css.tapa} data-grabada={!!k || undefined} disabled={!jura || abierta} onClick={abre} aria-label={k ? `Abrir la cartera de ${k}` : 'Tu cartera, sin grabar'} aria-hidden={abierta || undefined}><Piel tapa={tapa} cerrada={!abierta} className={css.piel} /><i className={css.reves} /></button>
      </div>}
      {avisos.jura && <button className="boton" type="button" disabled={ocupado} onClick={() => lista.jura(formula)}>Probar otra vez</button>}
      {jura && !abierta && <div className={css.abre}>
        <button className="boton" type="button" disabled={ocupado} onClick={abre}>Abrir la cartera</button>
        {r.otro && <button className="enlace" type="button" disabled={ocupado} onClick={lista.otroCargo}>No me veo en ese cargo: dame otro</button>}
        {avisos.otro && <p role="alert" className="mal">{avisos.otro.texto}</p>}
      </div>}
      {abierta && suya && <div className={css.tuEmbajada}><Placa e={r.e} n={suya.n} t={suya.t} /><div><p>{abrio ? `Has abierto la embajada en ${embajada(r.e)}. Tu arroba está en la puerta.` : `Sales en la embajada en ${embajada(r.e)}, con quien ya vive allí.`}</p><Link className="boton hueco" href={ruta(r.e)}>Entrar en la embajada</Link></div></div>}
      {abierta && <article className={css.bos}>
        <p><b>BOS</b> Boletín Oficial del Simcluster, núm. {numero(Date.parse(jura[1]))}</p>
        <p className="libro">{r.m === false ? 'No sale, porque te has quitado del mapa. Tu jura consta igual.' : <>@{r.a} toma posesión como <b>{k}</b> con la fórmula «{FORMULAS[jura[0]]}».</>}</p>
        <a className="boton" href={cuentaJura(r)} target="_blank" rel="noopener">Contarlo en X</a>
      </article>}
      {abierta && <Link className={`boton hueco ${css.fin}`} href="/perfil/despacho">Ir a mi despacho</Link>}
    </section>
  )
}
