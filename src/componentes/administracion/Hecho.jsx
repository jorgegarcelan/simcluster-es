import Link from 'next/link'
import { cierra, concurso } from '../../lib/comun/concursos.js'
import { ROLES } from '../../lib/comun/equipo.js'
import { firmas, votos } from '../comun/participa.js'
import { Confirma } from './Cosa.jsx'
import css from './panel.module.css'

// Alguien, dentro de una frase. De quien se ha ido de la lista solo queda el número de su DNIA. tras: la palabra que lleva delante
export const Quien = ({ p, tras = '' }) => p.a ? <>{tras} <Link href={`/administracion/personas/${p.n}`} prefetch={false}>@{p.a}</Link></> : `${{ '': 'El', a: 'al', de: 'del', por: 'por el' }[tras]} DNIA ${p.n} (ya no está)`
const rol = r => ROLES[r].toLowerCase(), titulo = id => concurso(id)?.titulo ?? id
// Lo que se ha ido con alguien al quitarle de la lista
const con = d => { const l = [d.ideas > 0 && (d.ideas === 1 ? '1 idea' : `${d.ideas} ideas`), d.candidaturas > 0 && (d.candidaturas === 1 ? '1 candidatura' : `${d.candidaturas} candidaturas`)].filter(Boolean).join(' y '); return `${d.rol ? `, que era ${rol(d.rol)}` : ''}${l && `, con ${l}`}` }

const FRASES = {
  'retira-idea': (d, p) => <>ha retirado una {d.articulo ? 'enmienda' : 'idea'} <Quien p={p} tras="de" />{d.firmas > 0 && `, con ${firmas(d.firmas)}`}</>,
  'recupera-idea': (d, p) => <>ha vuelto a publicar una {d.articulo ? 'enmienda' : 'idea'} <Quien p={p} tras="de" />{d.firmas > 0 && `, con ${firmas(d.firmas)}`}</>,
  'retira-candidatura': (d, p) => <>ha retirado la candidatura <Quien p={p} tras="de" /> a «{titulo(d.concurso)}»{d.votos > 0 && `, con ${votos(d.votos)}`}{d.gano && ', que había ganado'}</>,
  'retira-encuesta': d => `ha retirado del barómetro «${d.pregunta}», con ${votos(d.votos)}`,
  'cambia-cargo': (d, p) => <>ha {d.mano ? 'escrito a mano' : 'cambiado'} el cargo <Quien p={p} tras="de" /></>,
  'cambia-provincia': (d, p) => <>ha cambiado la provincia <Quien p={p} tras="de" /></>,
  'saca-mapa': (d, p) => <>ha sacado del mapa <Quien p={p} tras="a" /></>,
  'cierra-sesiones': (d, p) => <>ha cerrado la sesión <Quien p={p} tras="de" />{d.sesiones > 1 && ` en ${d.sesiones} navegadores`}</>,
  quita: (d, p) => `ha quitado de la lista al DNIA ${p.n}${con(d)}`,
  veta: (d, p) => `ha vetado al DNIA ${p.n}${con(d)}`,
  'levanta-veto': (d, p) => `ha levantado el veto al DNIA ${p.n}`,
  'cambia-fecha': d => `ha cambiado el cierre de «${titulo(d.concurso)}»: era el ${cierra({ hasta: d.antes })} y ahora es el ${cierra(d)}`,
  'cierra-concurso': d => `ha cerrado «${titulo(d.concurso)}», que se cerraba el ${cierra({ hasta: d.antes })}`,
  'reabre-concurso': d => `ha vuelto a abrir «${titulo(d.concurso)}», hasta el ${cierra(d)}`,
  'apunta-ganador': (d, p) => <>ha apuntado que «{titulo(d.concurso)}» lo ha ganado la candidatura <Quien p={p} tras="de" />, con {votos(d.votos)}</>,
  'quita-ganador': d => `ha quitado la ganadora que estaba apuntada en «${titulo(d.concurso)}»`,
  'da-rol': (d, p) => d.antes ? <>ha pasado <Quien p={p} tras="a" /> de {rol(d.antes)} a {rol(d.rol)}</> : <>ha hecho {rol(d.rol)} <Quien p={p} tras="a" /></>,
  'quita-rol': (d, p) => <>ha quitado el rol de {rol(d.antes)} <Quien p={p} tras="a" /></>,
  'hace-copia': d => `ha hecho una copia, con ${d.personas === 1 ? '1 persona' : `${d.personas} personas`}`,
  'para-cambios': () => 'ha parado los cambios en toda la web',
  'reanuda-cambios': () => 'ha reanudado los cambios',
  // Lo que hace la gente. No está en el registro: solo sale en el inicio
  'se-apunta': d => `se ha apuntado, con el número ${d.numero}`,
  propone: d => `ha propuesto una ${d.articulo ? 'enmienda' : 'idea'}`,
  'se-presenta': d => `se presenta a «${titulo(d.concurso)}» con «${d.con}»`,
}
// Una de esas cosas, en una frase. Si se vuelve a una versión anterior de la web, en el registro puede haber algo que esa aún no conocía
const Hecho = ({ h }) => <><Quien p={h.quien} /> {FRASES[h.que]?.(h.detalle, h.sobre) ?? <>ha hecho algo que esta versión de la web no conoce: {h.que}</>}.</>

const madrid = mas => new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', ...mas }), DIA = madrid({ day: 'numeric', month: 'short' }), HORA = madrid({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
export const hora = t => HORA.format(t)
// La hora si ha sido hoy, y si no, el día
export const cuandoFue = ahora => t => DIA.format(t) === DIA.format(ahora) ? hora(t) : DIA.format(t)
// Varias, con cuándo fue cada una. recupera: vuelve a publicar una idea retirada, y no está si no se puede desde ahí
export const Hechos = ({ l, cuando, recupera }) => <ul className={css.hechos}>{l.map(h => <li key={h.id}><time dateTime={h.t}>{cuando(new Date(h.t))}</time><div><p><Hecho h={h} /></p>{h.texto && <blockquote className="libro">{h.texto}</blockquote>}</div>{recupera && h.vuelve !== undefined && <Confirma que="Volver a publicarla" haz={() => recupera({ retirada: h.id }, `Has vuelto a publicar una ${h.detalle.articulo ? 'enmienda' : 'idea'} de @${h.sobre.a}.`)}>{h.vuelve ? `Sí, con ${firmas(h.vuelve)}` : h.detalle.firmas ? 'Sí, sin las firmas que tenía' : 'Sí, publicarla'}</Confirma>}</li>)}</ul>
