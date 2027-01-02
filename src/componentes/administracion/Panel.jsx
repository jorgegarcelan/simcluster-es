'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ROLES, secciones } from '../../lib/comun/equipo.js'
import { Retrato } from '../comun/Retrato.jsx'
import { refresca, useYo } from '../comun/sesion.js'
import { Barometro } from './Barometro.jsx'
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
import { Postales } from './Postales.jsx'
import { Registro } from './Registro.jsx'
import { useNuevo } from './useNuevo.js'
import { useTrae } from './useTrae.jsx'
import css from './panel.module.css'

const PAGINAS = { '': Inicio, personas: Personas, equipo: Equipo, concursos: Concursos, ideas: Ideas, citaciones: Citaciones, postales: Postales, barometro: Barometro, registro: Registro, estado: EstadoWeb }

// Las que están siempre a mano en el móvil, con un nombre que quepa. Las demás salen en «Más»
const A_MANO = [['', 'Inicio'], ['personas', 'Personas'], ['concursos', 'Concursos'], ['ideas', 'Ideas']]
const va = ruta => `/administracion${ruta && `/${ruta}`}`

// /administracion: el menú a la izquierda y la sección a la derecha. yo: quien mira, con su rol. n: de quién es la ficha que se ve, si es una. Lo que se puede ver y hacer lo decide el servidor en cada petición
// espera: lo que hay por hacer. nuevo: lo que ha llegado desde la última vez que se miró, como lo da useNuevo
export function Panel({ yo, seccion, n, ahora }) {
  const Pagina = n ? Ficha : PAGINAS[seccion], espera = useTrae('pendiente'), nuevo = useNuevo(espera.r?.llega, n ? null : seccion); useEffect(() => { refresca() }, [])
  return <div className={`mesa ${css.panel}`}><Menu yo={yo} seccion={seccion} cuantas={nuevo.cuantas} /><main className={css.cuerpo}><Pagina yo={yo} n={n} ahora={ahora} espera={espera} nuevo={nuevo} /></main></div>
}

// Cuántas cosas hay sin mirar, al lado del nombre de su sección
const Cuantas = ({ n }) => n > 0 && <><span className="oculto">, {n} sin mirar</span><b aria-hidden="true">{n}</b></>

// En el móvil quedan abajo las cuatro que más se usan, como en la web, y «Más» abre el menú entero
function Menu({ yo, seccion, cuantas }) {
  const [abierto, abre] = useState(false), boton = useRef(null), enElNavegador = useYo() !== undefined // la foto no se pinta en el servidor: si no está, falla antes de que Retrato se pueda enterar
  const actual = ruta => ruta === seccion ? 'page' : undefined, fuera = !A_MANO.some(([ruta]) => ruta === seccion)
  return (
    <div className={css.menu} onKeyDown={e => { if (e.key === 'Escape' && abierto) { abre(false); boton.current.focus() } }}>
      <Link className={css.casa} href="/administracion"><img src="/bandera.svg" width="42" height="28" alt="" />Administración</Link>
      <Buscador rol={yo.rol} />
      <nav className={css.aMano} aria-label="Lo que más se usa">
        {A_MANO.map(([ruta, nombre]) => <Link key={ruta} href={va(ruta)} aria-current={abierto ? undefined : actual(ruta)}><Icono de={ruta} />{nombre}<Cuantas n={cuantas(ruta)} /></Link>)}
        <button ref={boton} type="button" aria-expanded={abierto} aria-controls="secciones" data-aqui={abierto || fuera || undefined} onClick={() => abre(!abierto)}><Icono de="mas" />Más</button>
      </nav>
      <div id="secciones" className={abierto ? css.abierto : css.plegado}>
        <nav aria-label="Secciones">{secciones(yo.rol).map(([grupo, l]) => <div key={grupo}>
          {grupo && <p id={`grupo-${l[0][0]}`}>{grupo}</p>}
          <ul aria-labelledby={grupo ? `grupo-${l[0][0]}` : undefined}>{l.map(([ruta, nombre]) => <li key={ruta}><Link href={va(ruta)} aria-current={actual(ruta)}><Icono de={ruta} />{nombre}<Cuantas n={cuantas(ruta)} /></Link></li>)}</ul>
        </div>)}</nav>
        <div className={css.quien}>
          <Link href="/"><Icono de="vuelve" />Volver a la web</Link>
          <div>{enElNavegador && <Retrato de={yo} width="40" height="50" />}<p><b>@{yo.a}</b>{ROLES[yo.rol]}</p></div>
        </div>
      </div>
    </div>
  )
}
