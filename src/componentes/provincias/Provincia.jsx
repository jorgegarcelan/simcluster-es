'use client'
import { useEffect } from 'react'
import { enLargo } from '../../lib/comun/embajadas.js'
import { aQuien, avisaSinSellar, buscaGente, cuentaDerbi, cuentaProvincia, num } from '../../lib/comun/panel.js'
import { cartel, provincia } from '../../lib/comun/provincia.js'
import { PROVINCIAS, rutaDe } from '../../lib/comun/provincias.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba, refresca, useYo } from '../comun/sesion.js'
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { mide } from '../diseno/mide.js'
import { Silueta } from '../mapa/Silueta.jsx'
import { Barrita, Linea, Tarjeta, Va } from '../panel/piezas.jsx'
import panel from '../panel/panel.module.css'
import { personas } from './Provincias.jsx'
import css from './provincias.module.css'

const CABEN = 8 // en una columna, contando los sitios libres. Con más gente, el censo va a lo ancho
const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'Europe/Madrid' })
const HECHOS = { primera: () => 'llega a la República antes que nadie de aquí.', redondo: n => `hace que ya sean ${num(n)}.${n === 5 ? ' Se plantean poner un bar.' : ''}`, ultima: () => 'es la última persona en llegar.' }

// La página de una provincia. gente: quien vive en ella. hay: cuánta gente vive en cada una. total: la del país. estreno: si está estrenada, { t: cuándo, g: quién }, con lo que se sepa
export function Provincia({ p, gente, hay, total, estreno, ahora }) {
  const g = useYo(), soy = x => mismaArroba(x.a, g?.a); useEffect(() => { refresca() }, [])
  const [largo, nombre, frase] = PROVINCIAS[p], { n, puesto, derbi: d, dias, hoy, historia, vecinas, vacias } = provincia(p, gente, hay, ahora), mia = g?.p === p
  const sinCargo = gente.filter(x => !x.k).length, sinSellar = gente.filter(x => !x.j), avisa = g && aQuien({ ...g, p }, sinSellar)
  const muda = g === null ? <a className="boton" href="/api/x">Entrar con X</a> : g && !mia && <Va a="/perfil#sitio" className="boton hueco">{g.p ? 'Mudarme aquí' : 'Vivo aquí'}</Va>
  const alLado = <Tarjeta id="vecinas" icono="mapa" titulo="Las de al lado">
    <ul className={css.vecinas}>{vecinas.map(v => <li key={v.p}><Va a={rutaDe(v.p)} className={v.n ? '' : css.vacia}><Silueta p={v.p} className={css.silueta} /><b>{PROVINCIAS[v.p][1]}</b><span>{!v.n ? 'Nadie' : v.n === 1 ? 'Una persona' : personas(v.n)}</span></Va></li>)}</ul>
  </Tarjeta>
  return (
    <main className={`mesa ${panel.pagina}`}>
      <Cabecera titulo={<div className={css.frente}>
          <h1 style={{ '--mide': Math.max(...nombre.split(' ').map(mide)) }}>{nombre}</h1>
          <p className={css.real}>{largo !== nombre && `${largo}. `}{frase}</p>
          {estreno?.t && <p className={css.estreno}>{!estreno.g ? 'Se estrenó' : soy(estreno.g) ? 'La estrenaste tú' : <>La estrenó <Va a={estreno.g.ver}>@{estreno.g.a}</Va></>} el {enLargo(estreno.t)}.</p>}
          {n ? <dl>
            <div><dt>{n === 1 ? 'Persona' : 'Personas'}</dt><dd>{num(n)}</dd></div>
            <div><dt>Puesto</dt><dd>{puesto}.º</dd></div>
            {hoy > 0 && <div><dt>Hoy</dt><dd>+{num(hoy)}</dd></div>}
          </dl> : estreno ? <><h2>Se busca a alguien</h2><p>Ahora no vive nadie.</p></> : <><h2>Se busca a la primera persona</h2><p>Quien llegue primero estrena la provincia.</p></>}
          <p className={css.haceres}>
            {g === null && muda}
            <Va a={n ? cuentaProvincia(p, d, mia) : buscaGente(p, !!estreno)} className={`boton ${g === null ? 'hueco' : ''}`}>{!n ? `Buscar a alguien de ${largo}` : mia ? 'Pedir refuerzos en X' : 'Contarlo en X'}</Va>
            {g && muda}
          </p>
        </div>} dibujo={<div className={`${css.forma} ${n ? '' : css.sin} ${mia ? css.mia : ''}`}><Rayas /><Silueta p={p} className={css.silueta} /></div>} />
      {!n ? <div className={`${panel.tablero} ${css.dos}`}>
        <Tarjeta id="encuentras" icono="gente" titulo="Lo que te encuentras al llegar">
          <ul className={panel.plazas}>
            <li><Icono de="sube" /><div><h3>El último puesto</h3><p>Solo se puede subir.</p></div></li>
            <li><Icono de="gobierno" /><div><h3>Todo por hacer</h3><p>Nadie te lleva la contraria. De momento.</p></div></li>
            <li><Icono de="sitio" /><div><h3>Un país con menos huecos</h3><p>Al llegar tú, el suelo vacío baja de {vacias} a {vacias - 1}.</p></div></li>
          </ul>
        </Tarjeta>
        {alLado}
      </div> : <div className={`${panel.tablero} ${css.columnas} ${n > CABEN ? css.muchas : ''}`}>
        <Tarjeta id="censo" icono="gente" titulo="Quién vive aquí" dice={`${num(n)} de ${num(total)}`}>
          <ul className={css.censo}>
            {gente.map(x => <li key={x.a} className={soy(x) ? css.tuya : ''}><Va a={x.ver}><Retrato de={x} width="48" height="60" loading="lazy" /><span><b>@{x.a}</b><span>{x.k ?? 'Sin cargo todavía'}</span></span></Va></li>)}
            {Array.from({ length: Math.max(1, CABEN - n) }, (_, i) => <li key={i} className={css.libre} aria-hidden="true"><i /><span className="lapiz">Sitio libre</span></li>)}
          </ul>
        </Tarjeta>
        <div>
          {d && <Tarjeta id="pique" icono="sube" titulo="El pique">
            <p>{cuentaDerbi(d)}</p>
            <div className={css.barras}>{[[p, d.n], [d.rival, d.suyos]].map(([q, m]) => <div key={q}><span>{PROVINCIAS[q][1]}</span><Barrita v={m / Math.max(d.n, d.suyos)} className={q === p ? '' : css.rival} /><b>{num(m)}</b></div>)}</div>
            <div className={panel.pie}><Va a={rutaDe(d.rival)} className="boton hueco">Ver a la competencia</Va></div>
          </Tarjeta>}
          <Tarjeta id="cartel" icono="fuera" titulo="Así sale en X">
            <img className={css.cartel} src={cartel(p, n, d)} width="1200" height="630" loading="lazy" alt={`El cartel de ${nombre}: ${personas(n)}`} />
          </Tarjeta>
          <Tarjeta id="historia" icono="dia" titulo="Historia">
            <Linea v={dias} />
            <ol className={css.historia}>{historia.map(h => <li key={h.que + h.n}><time dateTime={h.t}>{dia.format(new Date(h.t))}</time><p><Va a={h.g.ver}>@{h.g.a}</Va> {HECHOS[h.que](h.n)}</p></li>)}</ol>
          </Tarjeta>
        </div>
        <div>
          <Tarjeta id="falta" icono="paro" titulo="Lo que falta">
            <dl>
              <div><dt><Icono de="paro" />Sin cargo</dt><dd>{sinCargo ? num(sinCargo) : 'Nadie'}</dd></div>
              <div><dt><Icono de="sumergida" />Sin entrar con X</dt><dd>{sinSellar.length ? num(sinSellar.length) : 'Nadie'}</dd></div>
              <div><dt><Icono de="gobierno" />Al frente</dt><dd className="lapiz">Vacante</dd></div>
            </dl>
            {avisa ? <div className={panel.pie}><Va a={avisaSinSellar(avisa.a)} className="boton hueco">Avisar a @{avisa.a}</Va></div> : !sinCargo && !sinSellar.length && <p>Todo en regla. Sospechoso.</p>}
          </Tarjeta>
          {alLado}
        </div>
      </div>}
    </main>
  )
}

// Las líneas con las que se graba su forma, en partes de lo que mide
const Rayas = () => <svg className={css.rayas} aria-hidden="true"><pattern id="rayas" width="1" height=".0165" patternContentUnits="objectBoundingBox"><rect width="1" height=".0095" fill="currentColor" /></pattern></svg>
