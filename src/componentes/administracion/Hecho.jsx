import Link from 'next/link'
import { concurso } from '../../lib/comun/concursos.js'
import { ROLES } from '../../lib/comun/equipo.js'
import { firmas, votos } from '../comun/participa.js'

// Alguien, dentro de una frase. De quien se ha ido de la lista solo queda el número de su DNIA. tras: la palabra que lleva delante
const Quien = ({ p, tras = '' }) => p.a ? <>{tras} <Link href={p.ver} prefetch={false}>@{p.a}</Link></> : `${{ '': 'El', a: 'al', de: 'del' }[tras]} DNIA ${p.n} (ya no está)`
const rol = r => ROLES[r].toLowerCase()

const FRASES = {
  'retira-idea': (d, p) => <>ha retirado una {d.articulo ? 'enmienda' : 'idea'} <Quien p={p} tras="de" />{d.firmas > 0 && `, con ${firmas(d.firmas)}`}</>,
  'retira-candidatura': (d, p) => <>ha retirado la candidatura <Quien p={p} tras="de" /> a «{concurso(d.concurso)?.titulo ?? d.concurso}»{d.votos > 0 && `, con ${votos(d.votos)}`}</>,
  'da-rol': (d, p) => d.antes ? <>ha pasado <Quien p={p} tras="a" /> de {rol(d.antes)} a {rol(d.rol)}</> : <>ha hecho {rol(d.rol)} <Quien p={p} tras="a" /></>,
  'quita-rol': (d, p) => <>ha quitado el rol de {rol(d.antes)} <Quien p={p} tras="a" /></>,
}
// Una cosa del registro, en una frase
export const Hecho = ({ h }) => <><Quien p={h.quien} /> {FRASES[h.que](h.detalle, h.sobre)}.</>
