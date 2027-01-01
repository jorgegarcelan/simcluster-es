import Link from 'next/link'
import { useEffect, useState } from 'react'
import { domicilio, FUERA } from '../../lib/comun/embajadas.js'
import { ROLES, SUPERADMIN } from '../../lib/comun/equipo.js'
import { silencia, useCalla } from '../comun/notificaciones.js'
import { cierraSesion } from '../comun/sesion.js'
import { Icono } from '../diseno/Icono.jsx'
import { Parte } from '../panel/piezas.jsx'
import { PideProvincia, PideTuit } from '../portada/Formularios.jsx'
import css from './perfil.module.css'

// Lo que se puede cambiar, con lo que hay ahora. Los formularios se abren en su renglón
export function Tramites({ lista }) {
  const { r, ocupado, abierto } = lista, { k, sitio, p, e } = r, [cerrando, ponCerrando] = useState(''), [desde, ponDesde] = useState(0), calla = useCalla(), pideTuit = !sitio && (abierto === 'cargo' || !k && !r.busca)
  const fallo = donde => lista.avisos[donde] && <p className={`mal ${css.ancho}`} role="alert">{lista.avisos[donde].texto}</p>
  const boton = (hace, texto, mas) => <button className="boton hueco" type="button" onClick={hace} {...mas}>{texto}</button>
  const sal = async () => { ponCerrando('Cerrando…'); if (!await cierraSesion()) ponCerrando('No se ha podido cerrar. Prueba otra vez.') }
  // Con /perfil#sitio se llega con el formulario de la provincia y el país ya abierto. Se quita de la dirección para que valga otra vez
  useEffect(() => {
    const mira = () => { if (location.hash === '#sitio') { history.replaceState(null, '', location.pathname); lista.abre('sitio') } }
    mira(); addEventListener('hashchange', mira); return () => removeEventListener('hashchange', mira)
  }, [])
  return (
    <Parte id="tramites" titulo="Trámites">
      <fieldset className={css.tramites} disabled={ocupado}>
        {!sitio && <div className={css.tramite}>
          <h3><Icono de="paro" />Cargo</h3><p>{lista.buscando ? 'Buscando…' : k?.[0] ?? 'Sin cargo todavía'}</p>
          <div>{r.otro && boton(lista.otroCargo, 'Otro cargo', { id: 'otro' })}{!k && r.busca && !lista.buscando && boton(lista.buscaMios, 'Dame un cargo')}{k && r.quedan > 0 && abierto !== 'cargo' && boton(() => lista.abre('cargo'), 'Pegar otro tuit')}</div>
          {fallo('otro')}{pideTuit && <PideTuit lista={lista} />}
        </div>}
        <div className={css.tramite}>
          <h3><Icono de="sitio" />Provincia</h3><p>{p ? domicilio(p, e) : 'Sin provincia todavía'}</p>
          <div>{!sitio && abierto !== 'sitio' && boton(() => lista.abre('sitio'), p === FUERA && !e ? 'Cambiarla o decir el país' : 'Cambiarla')}</div>
          {(sitio || abierto === 'sitio') && <PideProvincia lista={lista} />}
        </div>
        {!sitio && <div className={css.tramite}>
          <h3><Icono de="mapa" />Mapa</h3><p>{r.m ? 'Sales con tu foto y tu cargo' : 'No sales, y no firmas la Constitución'}</p>
          <div>{r.m && <Link className="boton hueco" href={`/mapa?p=${p}`}>Verme</Link>}{boton(() => lista.muestra(!r.m), r.m ? 'Quitarme' : 'Salir en el mapa')}</div>
          {fallo('mapa')}
        </div>}
        {r.rol && <div className={css.tramite}>
          <h3><Icono de="equipo" />Equipo</h3><p>{ROLES[r.rol]}</p>
          <div><Link className="boton hueco" href="/administracion" prefetch={false}>Administración</Link></div>
        </div>}
        <div className={css.tramite}>
          <h3><Icono de="aviso" />Notificaciones</h3><p role="status">{calla ? 'En silencio en este navegador' : 'Saltan cuando hay algo para ti'}</p>
          <div>{boton(() => silencia(!calla), calla ? 'Que salten' : 'Silenciarlas')}</div>
        </div>
        <div className={css.tramite}>
          <h3><Icono de="movil" />Sesión</h3><p role="status">{cerrando || (r.j ? 'Abierta con X en este navegador' : 'Sin sellar')}</p>
          <div>{!r.j && <a className="boton hueco" href="/api/x">Entrar con X</a>}{boton(sal, 'Cerrar sesión')}</div>
        </div>
        <div className={css.tramite}>
          <h3><Icono de="registro" />Lista</h3><p>Eres el número {r.n}{r.n === SUPERADMIN && ', que lleva la web y no se puede quitar desde aquí'}</p>
          <div>{abierto !== 'quita' && r.n !== SUPERADMIN && boton(e => { ponDesde(e.timeStamp); lista.abre('quita') }, 'Quitarme de la lista', { id: 'quitarme' })}</div>
          {/* No sale donde estaba el botón, pero si se cierra algo de arriba puede quedar ahí. El segundo de dos clics seguidos no cuenta */}
          {abierto === 'quita' && <div className={`${css.ancho} ${css.seguro}`}>
            <p id="seguro" tabIndex={-1}><b>¿Seguro que quieres quitarte?</b> Se borran tu número, tu cargo, tu foto, tus ideas, tus firmas, tus candidaturas y tus votos. No se puede deshacer.</p>
            {boton(e => e.timeStamp - desde > 600 && lista.quita(), 'Sí, quitarme')}{boton(() => lista.abre(''), 'No, me quedo')}
          </div>}
          {fallo('quita')}
        </div>
      </fieldset>
    </Parte>
  )
}
