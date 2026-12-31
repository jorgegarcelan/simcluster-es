import Link from 'next/link'
import { MOTIVOS } from '../../lib/comun/citaciones.js'
import { ARTICULOS } from '../../lib/comun/constitucion.js'
import { mide } from '../diseno/mide.js'
import { Sobre } from '../diseno/Sobre.jsx'
import css from './cedula.module.css'

const { id, n } = ARTICULOS.find(x => x.id === 'nacionalidad')

// El papel. a: a quién se cita; sin arroba, el hueco va a lápiz. por: el motivo. dentro: si ya ha entrado con X. as: qué título es
export function Cedula({ a, por, dentro, as: T = 'h2' }) {
  return (
    <div className={css.cedula}>
      <div className={css.membrete}><img src="/bandera.svg" width="60" height="40" alt="" /><p><b>República del Simcluster</b> <span>Registro Civil</span></p><p className={css.que}>Citación</p></div>
      <T className={css.quien}><span>Se cita a</span> {a ? <b style={{ '--mide': mide(`@${a}`) }}>@{a}</b> : <b className="lapiz">@quien_falte</b>}</T>
      <div className={css.cuerpo}>
        <dl className={css.datos}>
          <div className={css.motivo}><dt>Motivo</dt><dd>{MOTIVOS[por]}</dd></div>
          <div><dt>Qué traer</dt><dd>Su cuenta de X</dd></div>
          {!dentro && <div><dt>Plazo</dt><dd>Ayer</dd></div>}
        </dl>
        <p className={`tampon ${css.sello}`}>{dentro ? 'Compareció' : 'Urgente'}</p>
      </div>
      <p className={`libro ${css.norma}`}><Link href={`/constitucion#${id}`}>Artículo {n}</Link>. La nacionalidad se adquiere entrando con X. No se exigirá un mínimo de seguidores.</p>
    </div>
  )
}

// La citación, saliendo de su sobre
export const EnSuSobre = ({ a, ...mas }) => <Sobre abierto a={`@${a ?? 'quien_falte'}`} donde="Donde esté" className={css.sobre}><Cedula a={a} {...mas} /></Sobre>
