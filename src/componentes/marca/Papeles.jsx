import Link from 'next/link'
import { Firma } from '../diseno/Firma.jsx'
import { Lacre } from '../diseno/Lacre.jsx'
import { Matasellos, Sello } from '../diseno/Sello.jsx'
import css from './papeles.module.css'

// Con qué se marca un papel, cada cosa en el suyo. Al pasar el cursor se vuelve a poner: el lacre y el tampón caen, y la firma se escribe
const PAPELES = [
  ['Lacre', 'En lo que ya está cerrado.', <div key="p" className={css.sobre}>
    <svg viewBox="0 0 300 190" aria-hidden="true"><path className={css.dorso} d="M0 0H300V190H0Z" /><path className={css.pliegue} d="M0 190L118 88M300 190L182 88" /><path className={css.caida} d="M0 0L138 106Q150 114 162 106L300 0Z" /><path className={css.solapa} d="M0 0L138 102Q150 110 162 102L300 0Z" /></svg>
    <Lacre className={css.lacre} />
  </div>],
  ['Tampón', 'En lo que está en trámite.', <div key="p" className={css.expediente}><p className={css.membrete}><img src="/bandera.svg" width="60" height="40" alt="" /><span>República del Simcluster</span></p><p className={`libro ${css.asunto}`}>Concurso de la moneda</p><p className={`tampon ${css.tampon}`}>Aplazado</p></div>],
  ['Firma', 'A boli. Sale de la arroba y siempre es igual.', <div key="p" className={css.pliego}><p className="libro">Por la República,</p><p className={css.renglon}><Firma a="ana" /></p><p>@ana</p></div>],
  ['Sello', <>Para quien ha hecho el país. <Link href="/fundadores">Ver el álbum</Link></>, <div key="p" className={css.carta}><p className={css.senas}>Ana<br />C/ Caché, 404<br />RAMdrid</p><div className={css.franqueo}><Sello a="ana" n={1} /><Matasellos t="2026-12-20T12:00:00Z" a="ana" className={css.mata} /></div></div>],
]
export const Papeles = () => PAPELES.map(([nombre, para, papel]) => <div key={nombre} className={css.pieza}><div className={css.vitrina}>{papel}</div><h3>{nombre}</h3><p>{para}</p></div>)
