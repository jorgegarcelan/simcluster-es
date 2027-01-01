'use client'
import { useEffect, useState } from 'react'
import { embajada, enLargo, ruta, sitio } from '../../lib/comun/embajadas.js'
import { cuentaJura, FORMULAS, pasaLaCartera } from '../../lib/comun/jura.js'
import { visados } from '../../lib/comun/visados.js'
import { pideTodo, reparte } from '../comun/buzon.js'
import { useDatos } from '../comun/Miniaturas.jsx'
import { Retrato } from '../comun/Retrato.jsx'
import { refresca, useYo } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Escudo } from '../diseno/Escudo.jsx'
import { Firma } from '../diseno/Firma.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { useVisto } from '../diseno/useVisto.js'
import { Actos } from '../jura/Actos.jsx'
import { Va } from '../panel/piezas.jsx'
import css from './despacho.module.css'
import { Paginas } from './Paginas.jsx'
import { Puerta } from './Puerta.jsx'

// Dónde se ve que ya se ha hecho cada cosa: en los visados del pasaporte
const HECHO = { '/ideas': ['ideas', 'firmas'], '/concursos': ['voto', 'candidatura'] }

// Tu despacho: el cargo en la placa de la puerta, el acta de tu toma de posesión y lo que puedes hacer con él. Los asuntos de cada cargo llegarán con el Gobierno, y la bandeja lo dice
export function Despacho() {
  const g = useYo(), d = useDatos(), [todo, ponTodo] = useState(null), [falla, ponFalla] = useState(false), k = g?.k?.[0], lleno = k && !g.sitio
  const pide = () => { ponFalla(false); pideTodo(!!g.j).then(ponTodo, () => ponFalla(true)) }
  useEffect(() => { refresca() }, []); useEffect(() => { if (g) pide() }, [g?.a, g?.j])
  useEffect(() => { if (g && todo) reparte(g, todo) }, [g, todo]) // quien viene de jurar ya no tiene pendiente lo que tenía al entrar
  const pasa = lleno && g.jura && todo && pasaLaCartera(g, todo.gente), hechos = todo && g ? visados(g, todo, true).filter(v => !v.falta).map(v => v.que) : []
  return (
    <main className={`mesa ${css.pagina}`}>
      <Cabecera de="estado" titulo="Mi despacho" dice={lleno ? 'Tu cargo, tu jura y lo que puedes hacer.' : 'Cada cargo tiene el suyo.'} dibujo={<Puerta nombre={lleno ? k : 'Tu cargo'} lapiz={!lleno} pie={!lleno ? 'Por abrir' : g.jura ? `Abierto el ${enLargo(g.jura[1])}` : 'Abierto, sin jurar'} />}>
        {g && <Paginas conDibujo />}
      </Cabecera>
      <div className={css.cuerpo}>
        <div className={css.carpeta}>{g === undefined ? <Hoja que="Registro"><p role="status">Abriendo el despacho…</p></Hoja> : <Acta g={g} lleno={lleno} />}</div>
        <div className={css.tablero}>
          {lleno && <Casilla icono="lema" titulo="Por qué este cargo"><p>{g.k[1]}. No lo lleva nadie más.</p><Va a="/perfil#tramites">Cambiarlo</Va></Casilla>}
          {pasa && !falla && <Casilla icono="paro" titulo="La cartera">
            {pasa.de ? <Mano g={pasa.de}>Te la entregó</Mano> : <p>La estrenaste tú: antes no había jurado nadie.</p>}
            {pasa.a ? <Mano g={pasa.a}>Se la entregaste a</Mano> : <p>La tienes tú hasta que jure la siguiente persona.</p>}
          </Casilla>}
          {falla && lleno && g.jura && <Casilla icono="paro" titulo="La cartera"><p role="status">No se ha podido mirar de quién la recibiste.</p><button className="enlace" type="button" onClick={pide}>Probar otra vez</button></Casilla>}
          {lleno && g.e && <Casilla icono="bandera" titulo="Tu embajada"><p>{g.frente ? 'Estás al frente de la de' : 'Vives en la de'} {embajada(g.e)}.</p><Va a={ruta(g.e)}>Entrar</Va></Casilla>}
          <Casilla icono="registro" titulo="Bandeja de asuntos"><p>Vacía. Los asuntos de cada cargo llegarán cuando haya Gobierno y vecinos simulados.</p><Va a="/hoja-de-ruta">Ver cuándo toca</Va></Casilla>
        </div>
      </div>
      <section className={css.puedes} aria-labelledby="puedes"><h2 id="puedes">{lleno ? 'Mientras tanto, con tu cargo puedes' : 'Con un cargo se puede'}</h2><Actos d={d} hechos={Object.keys(HECHO).filter(p => HECHO[p].some(v => hechos.includes(v)))} className={css.actos} /></section>
    </main>
  )
}

// Un papel oficial. que: lo que pone arriba a la derecha
const Hoja = ({ que, children }) => <article className={css.papel}><header><Escudo hueco="var(--papel-claro)" /><p>República del Simcluster</p><p>{que}</p></header>{children}</article>
const Casilla = ({ icono, titulo, children }) => <section className={css.casilla}><h2><Icono de={icono} />{titulo}</h2>{children}</section>
const Mano = ({ g, children }) => <div className={css.mano}><Retrato de={g} width="40" height="50" /><p>{children} <Va a={g.ver}>@{g.a}</Va></p></div>

// El acta. A bolígrafo, lo que has dicho tú; a lápiz, lo que falta
const Dicha = ({ de }) => <p className={css.dicha} ref={useVisto()}><span className="pluma">{FORMULAS[de]}.</span></p>
export function Acta({ g, lleno }) {
  const falta = !g ? ['Con el cargo viene un despacho', 'El tuyo sale de tus tuits. Antes de ejercerlo se jura, y entonces se abre esta puerta.', 'Tomar posesión', '/jura']
    : g.sitio ? ['Falta saber dónde vives', 'Con la provincia sale el cargo, y con el cargo se abre el despacho.', 'Seguir', '/jura']
    : !lleno ? ['Falta el cargo', 'Sale de tus tuits, y con él se abre el despacho.', 'Conseguir un cargo', g.j ? '/jura' : '/perfil#tramites'] : null
  if (falta) return <Hoja que="Registro"><div className={css.nada}><h2>{falta[0]}</h2><p>{falta[1]}</p><Va a={falta[3]} className="boton">{falta[2]}</Va></div></Hoja>
  return (
    <Hoja que="Acta de toma de posesión">
      <div className={css.acta}>
        <p className="libro">En {sitio(g.p, g.e)}, {g.jura ? <>el {enLargo(g.jura[1])}</> : <span className="lapiz">el día que sea</span>}, <b>@{g.a}</b> toma posesión del cargo de <b>{g.k[0]}</b> y, preguntada su conciencia, dice:</p>
        {g.jura ? <Dicha de={g.jura[0]} /> : <p className={`lapiz ${css.dicha}`}>Juro o prometo…</p>}
        <div className={css.firma}>{g.jura ? <Firma a={g.a} /> : <span className="lapiz">Sin firmar</span>}</div>
      </div>
      <div className={css.botones}>{g.jura ? <><a className="boton" href={cuentaJura(g)} target="_blank" rel="noopener">Contarlo en X</a><Va a="/jura" className="boton hueco">Abrir la cartera</Va></> : <><Va a="/jura" className="boton">Jurar el cargo</Va><p>Se jura una vez, y vale aunque cambies de cargo.</p></>}</div>
    </Hoja>
  )
}
