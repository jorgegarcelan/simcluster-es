import { useMemo, useRef } from 'react'
import { FUNDACION, ganas, num, pct, tareas } from '../../lib/comun/panel.js'
import { PROVINCIAS } from '../../lib/comun/provincias.js'
import { inclina } from '../comun/inclina.js'
import { Icono } from '../diseno/Icono.jsx'
import { Dnia } from '../portada/Dnia.jsx'
import { Va } from './piezas.jsx'
import css from './panel.module.css'

const CUANTAS = 3
const Efecto = ({ x }) => x.cifra && <p className={css.efecto}><span>{x.cifra}</span><span className="oculto">: ahora,</span> <span className={css.antes}>{x.antes}</span><Icono de="va" /><span className="oculto">y si lo haces,</span> <b>{x.luego}</b></p>

// Lo tuyo, en la tarjeta amarilla de la página: cuánto pesas en el país y qué puedes hacer ahora, con la cifra que mueve. mias: si ya se sabe qué has votado y firmado
// A quien está en la lista y no ha entrado con X se le dice eso antes que nada. Lo demás que puede hacer va debajo, en renglones
export function TeToca({ g, c, mias }) {
  const lienzo = useRef(null), vecinos = c.por.get(g?.p)?.length, l = tareas(g, c, mias).slice(0, CUANTAS), sella = l.find(x => x.id === 'sellar'), otras = l.filter(x => x !== sella)
  const d = useMemo(() => g ? { arroba: g.a, numero: g.n, fecha: +new Date(g.t ?? FUNDACION), cargo: g.k?.[0], provincia: g.p, pais: g.e, sellado: g.j, ver: g.ver } : {}, [g])
  return (
    <section className={css.toca} aria-labelledby="toca">
      <div className={css.dice}>
        <h2 id="toca">{!g ? `Somos ${num(c.n)}. Contigo, ${num(c.n + 1)}` : sella ? 'Te falta entrar con\u00a0X' : `Somos ${num(c.n)}. Lo que hagas se nota`}</h2>
        <p>{!g ? 'Entra con X y saca tu DNIA: así cuentas en todo lo que hay aquí debajo.' : sella ? 'Ya estás en la lista, pero tu DNIA está sin sellar.' : g.m === false ? 'Eso, sin contarte: te has quitado del mapa.' : <>Eres el <b>{pct(1, c.n)}</b> del país{vecinos ? <> y el <b>{pct(1, vecinos)}</b> de {PROVINCIAS[g.p][1]}</> : ''}.</>}</p>
      </div>
      <Va a={g ? '/perfil' : '/que-es'} className={css.dnia} aria-label={g ? 'Tu pasaporte' : 'Qué es el DNIA'} {...inclina}><span><Dnia ref={lienzo} d={d} golpe={0} /></span></Va>
      {sella && <div className={css.entra}>
        <div><Efecto x={sella} /><Va a={sella.ruta} className="boton">{sella.verbo}</Va><p>De X leemos tu arroba, tu foto, tu bio y el número de tu cuenta. No podemos publicar nada por ti.</p></div>
        <section aria-labelledby="ganas"><h3 id="ganas">Al entrar</h3><ul>{ganas(g, c).map(([icono, que]) => <li key={icono}><Icono de={icono} />{que}</li>)}</ul></section>
      </div>}
      {otras.length > 0 && <ul className={sella ? css.ademas : css.tareas}>{otras.map((x, i) => (
        <li key={x.id}>
          <h3><Icono de={x.icono} />{x.titulo}</h3>
          <p>{x.dice}</p>
          <Efecto x={x} />
          <Va a={x.ruta} className={`boton ${i || sella ? 'hueco' : ''}`}>{x.verbo}</Va>
        </li>
      ))}</ul>}
    </section>
  )
}
