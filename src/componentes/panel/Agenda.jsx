import { GEO } from '../../lib/comun/geo.js'
import { aQuien, avisaSinSellar, buscaGente, cerca, enX, estreno, hito, num } from '../../lib/comun/panel.js'
import { enFrase } from '../../lib/comun/concursos.js'
import { rutaDe } from '../../lib/comun/provincias.js'
import { Retrato } from '../comun/Retrato.jsx'
import { mismaArroba } from '../comun/sesion.js'
import { nombre } from '../mapa/provinciasDelMapa.js'
import { Casillas, Parte, Tarjeta, Va } from './piezas.jsx'
import css from './panel.module.css'

const TODOS = 250, ULTIMOS = 75, LIBRES = 25
const IDS = Object.keys(GEO)
// Cuántas caras por fila: más ancho que alto, y que la última fila quede lo más llena posible
const porFila = n => { const f = Math.round(Math.sqrt(n) * 1.4), sobra = x => Math.ceil(n / x) * x - n; return [f, f - 1, f + 1, f - 2, f + 2].filter(x => x > 0).reduce((a, b) => sobra(b) < sobra(a) ? b : a) }

// Lo que solo sale entre todos: cuánto falta, quién lo ha movido y qué se puede hacer
export function Agenda({ g, c }) {
  const { n, gente, por, vacias, concurso: v } = c, meta = hito(n), faltan = meta - n, soy = x => mismaArroba(x.a, g?.a), vacia = vacias.length > 0 && cerca(g?.p, vacias, g?.a), ultima = estreno(c)
  // Con cientos de personas no cabe el país entero: salen las últimas y los primeros huecos
  const caben = meta <= TODOS, muro = caben ? gente : gente.slice(-ULTIMOS), libres = caben ? faltan : Math.min(faltan, LIBRES)
  const sinCargo = gente.filter(x => !x.k), sinSellar = gente.filter(x => !x.j), conCargo = n - sinCargo.length, voto = v?.candidaturas.some(x => x.votada)
  const orden = IDS.toSorted((a, b) => (por.get(b)?.length ?? 0) - (por.get(a)?.length ?? 0)), avisa = l => g && aQuien(g, l), deParado = avisa(sinCargo), sinSello = avisa(sinSellar)
  return (
    <Parte id="agenda" titulo="Agenda 2027" dice="Lo que solo sale si lo hacemos entre todos." clase={css.metas}>
      <Tarjeta titular="h3" id="llegar" icono="gente" titulo={`Llegar a ${num(meta)}`} className={css.cien}>
        <div className={css.alto}><p>{caben ? 'Esto es el país entero, por orden de llegada.' : 'Estas son las últimas personas en llegar.'} {faltan === 1 ? 'Falta una' : `Faltan ${num(faltan)}`}.</p><Va a="/citaciones" className="boton">Citar a alguien</Va></div>
        <div className={css.muro} style={{ '--fila': porFila(muro.length + libres) }} aria-hidden="true">{muro.map(x => <span key={x.a} title={`@${x.a}`} className={soy(x) ? css.tuya : ''}><Retrato de={x} width="64" height="80" loading="lazy" /></span>)}{Array.from({ length: libres }, (_, i) => <span key={i} className={css.libre}>{n + 1 + i}</span>)}</div>
      </Tarjeta>
      <Tarjeta titular="h3" id="repoblacion" icono="sitio" titulo="Repoblación">
        <p>{vacias.length ? `${vacias.length === 1 ? 'Queda una provincia' : `Quedan ${vacias.length} provincias`} de 52 sin nadie.` : 'Hay gente en las 52 provincias.'}{ultima && <> La última la estrenó <Va a={ultima.g.ver}>@{ultima.g.a}</Va>: {nombre(ultima.p)}.</>}</p>
        <Casillas llenas={por.size} total={52} tuya={orden.indexOf(por.has(g?.p) ? g.p : '')} />
        {vacia && <details><summary>Ver las vacías</summary><ul>{vacias.map(p => <li key={p}><Va a={rutaDe(p)}>{nombre(p)}</Va></li>)}</ul></details>}
        <div className={css.pie}>{vacia ? <Va a={buscaGente(vacia, c.estrenadas.has(vacia))} className="boton hueco">Buscar gente de {nombre(vacia)}</Va> : <Va a="/mapa" className="boton hueco">Ver el mapa</Va>}</div>
      </Tarjeta>
      <Tarjeta titular="h3" id="empleo" icono="paro" titulo="Pleno empleo">
        <p>{sinCargo.length ? `${num(conCargo)} de ${num(n)} tienen cargo. ${sinCargo.length === 1 ? 'A una persona le falta el suyo' : `A ${num(sinCargo.length)} les falta el suyo`}, y sale de sus tuits.` : n ? 'Todo el mundo tiene cargo. Trabajo, ya es otra cosa.' : 'Todavía no hay a quién dárselo.'}</p>
        <Casillas llenas={conCargo} total={n} />
        <div className={css.pie}>{g && !g.k ? <Va a="/perfil" className="boton hueco">Conseguir el mío</Va>
          : deParado ? <Va a={enX(`@${deParado.a}, en la República del Simcluster te están guardando un cargo. Sale de tus tuits, así que tú sabrás.`)} className="boton hueco">Avisar a @{deParado.a}</Va>
          : !g ? <Va a="/api/x" className="boton hueco">Pedir un cargo</Va> : <Va a="/mapa" className="boton hueco">Ver los cargos</Va>}</div>
      </Tarjeta>
      <Tarjeta titular="h3" id="papeles" icono="sello" titulo="Papeles en regla">
        <p>{sinSellar.length ? `${num(c.conX)} ${c.conX === 1 ? 'persona firma' : 'personas firman'} la Constitución. ${sinSellar.length === 1 ? 'A una le falta' : `A ${num(sinSellar.length)} les falta`} entrar con X.` : n ? 'Todo el país ha firmado la Constitución. Que alguien la lea.' : 'Todavía no hay quien firme la Constitución.'}</p>
        <Casillas llenas={c.conX} total={n} />
        <div className={css.pie}>{!g?.j ? <Va a="/api/x" className="boton hueco">Entrar con X</Va>
          : sinSello ? <Va a={avisaSinSellar(sinSello.a)} className="boton hueco">Avisar a @{sinSello.a}</Va>
          : <Va a="/constitucion" className="boton hueco">Ver las firmas</Va>}</div>
      </Tarjeta>
      {v?.candidaturas.length > 0 && <Tarjeta titular="h3" id="quorum" icono="voto" titulo="Quórum">
        <p>{v.votos === 1 ? 'Ha votado una persona' : `Han votado ${num(v.votos)}`} de {num(Math.max(c.conX, v.votos))}. El recuento es público; quién vota a quién, no.</p>
        <Casillas llenas={v.votos} total={Math.max(c.conX, v.votos)} />
        <div className={css.pie}>{voto ? <Va a={enX(`Ya he votado ${enFrase(v)} de la República del Simcluster. Somos ${num(v.votos)}, y el país no se decide solo.`, `/concursos/${v.id}`)} className="boton hueco">Pedir que voten</Va>
          : <Va a={`/concursos/${v.id}#papeleta`} className="boton hueco">{g?.j ? 'Votar' : 'Ver qué se vota'}</Va>}</div>
      </Tarjeta>}
    </Parte>
  )
}
