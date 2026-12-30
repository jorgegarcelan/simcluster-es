'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ROLES, secciones } from '../../lib/comun/equipo.js'
import { Retrato } from '../comun/Retrato.jsx'
import { refresca, useYo } from '../comun/sesion.js'
import { Buscador } from './Buscador.jsx'
import { Citaciones } from './Citaciones.jsx'
import { Concursos } from './Concursos.jsx'
import { Equipo } from './Equipo.jsx'
import { EstadoWeb } from './EstadoWeb.jsx'
import { Ficha } from './Ficha.jsx'
import { Icono } from '../diseno/Icono.jsx'
import { Ideas } from './Ideas.jsx'
import { Inicio } from './Inicio.jsx'
import { Personas } from './Personas.jsx'
import { Registro } from './Registro.jsx'
import css from './panel.module.css'

const PAGINAS = { '': Inicio, personas: Personas, equipo: Equipo, concursos: Concursos, ideas: Ideas, citaciones: Citaciones, registro: Registro, estado: EstadoWeb }

// /administracion: el archivador a la izquierda, con una pestaña por sección, y la sección a la derecha. yo: quien mira, con su rol. n: de quién es la ficha que se ve, si es una. Lo que se puede ver y hacer lo decide el servidor en cada petición
export function Panel({ yo, seccion, n, ahora }) {
  const Pagina = n ? Ficha : PAGINAS[seccion]; useEffect(() => { refresca() }, [])
  return <div className={css.panel}><Menu yo={yo} seccion={seccion} /><main className={css.cuerpo}><Pagina yo={yo} n={n} ahora={ahora} /></main></div>
}

// En el móvil se pliega
function Menu({ yo, seccion }) {
  const [abierto, abre] = useState(false), boton = useRef(null), enElNavegador = useYo() !== undefined // la foto no se pinta en el servidor: si no está, falla antes de que Retrato se pueda enterar
  return (
    <div className={css.menu} onKeyDown={e => { if (e.key === 'Escape' && abierto) { abre(false); boton.current.focus() } }}>
      <div className={css.cabeza}>
        <Link className={css.casa} href="/administracion"><img src="/bandera.svg" width="54" height="36" alt="" />Administración</Link>
        <button ref={boton} className="boton hueco" type="button" aria-expanded={abierto} aria-controls="secciones" onClick={() => abre(!abierto)}>Menú</button>
      </div>
      <div id="secciones" className={abierto ? css.abierto : css.plegado}>
        <Buscador rol={yo.rol} seccion={seccion} />
        <nav aria-label="Secciones">{secciones(yo.rol).map(([grupo, l]) => <div key={grupo}>
          {grupo && <p id={`grupo-${l[0][0]}`}>{grupo}</p>}
          <ul aria-labelledby={grupo ? `grupo-${l[0][0]}` : undefined}>{l.map(([ruta, nombre]) => <li key={ruta}><Link href={`/administracion${ruta && `/${ruta}`}`} aria-current={ruta === seccion ? 'page' : undefined}><Icono de={ruta} />{nombre}</Link></li>)}</ul>
        </div>)}</nav>
        <div className={css.quien}>
          {enElNavegador && <Retrato de={yo} width="40" height="50" />}<p><b>@{yo.a}</b>{ROLES[yo.rol]}</p>
          <Link href="/"><Icono de="vuelve" />Volver a la web</Link>
        </div>
      </div>
    </div>
  )
}
