'use client'
// TEMPORAL: las piezas que comparten las tres versiones. Cada una les pone su CSS
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ETAPAS, OTRA } from '../lib/comun/etapas.js'
import { PROVINCIAS } from '../lib/comun/provincias.js'
import { cuenta, LARGO, limpia, pega } from '../lib/espera/textoDeIdea.js'
import { enFrase } from '../componentes/espera/Dentro.jsx'
import { Provincias } from '../componentes/espera/Provincias.jsx'
import { Retrato } from '../componentes/espera/Retrato.jsx'
import { cierraSesion, useYo } from '../componentes/espera/sesion.js'
import { NOTAS } from '../componentes/espera/useLista.jsx'

const alMandar = (campo, f) => e => { e.preventDefault(); f(new FormData(e.currentTarget).get(campo)) }
const Aviso = ({ id, de, nota }) => <p id={id} role="status" className={de?.mal ? 'mal' : ''}>{de?.texto ?? nota}</p>

export const paginas = base => [[base, 'DNIA'], ['/mapa', 'Mapa'], ['/hoja-de-ruta', 'Hoja de ruta'], [`${base}/ideas`, 'Ideas'], ['/que-es', 'Qué es']]
export function Paginas({ base, css }) {
  const ruta = usePathname()
  return <nav className={css.paginas} aria-label="Páginas">{paginas(base).map(([r, nombre]) => <Link key={r} href={r} aria-current={ruta === r ? 'page' : undefined}>{nombre}</Link>)}</nav>
}

// A la derecha de la barra: entrar, o tu perfil
export function Sesion({ base, css }) {
  const g = useYo()
  return g ? <Perfil key={g.a} g={g} base={base} css={css} /> : g === null && <a className={`boton hueco ${css.entra}`} href="/api/x">Entrar con X</a>
}
function Perfil({ g, base, css }) {
  const [abierto, abre] = useState(false), [estado, ponEstado] = useState(''), caja = useRef(null), boton = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const fuera = e => { if (!caja.current?.contains(e.target)) abre(false) }, tecla = e => { if (e.key === 'Escape') { abre(false); boton.current.focus() } }
    document.addEventListener('pointerdown', fuera); document.addEventListener('focusin', fuera); document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('focusin', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])
  const cierra = async () => { ponEstado('cerrando'); if (!await cierraSesion()) ponEstado('mal') }
  return (
    <div className={css.perfil} ref={caja}>
      <button ref={boton} type="button" aria-label={`Tu perfil, @${g.a}`} aria-expanded={abierto} aria-controls="perfil" onClick={() => { abre(!abierto); ponEstado('') }}>
        <Retrato de={g} width="32" height="40" /><span>@{g.a}</span>
        <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
      <div id="perfil" className={css.menu} hidden={!abierto}>
        <p><b>@{g.a}</b>Número {g.n} en la lista</p>
        <p>{g.k?.[0] ?? 'Sin cargo todavía'}</p>
        <Link href={base} onClick={() => abre(false)}>Mi DNIA</Link>
        {g.j ? <button className="enlace" type="button" disabled={estado === 'cerrando'} onClick={cierra}>Cerrar sesión</button> : <a href="/api/x">Entrar con X</a>}
        <p role="status">{estado === 'mal' && 'No se ha podido cerrar. Prueba otra vez.'}</p>
      </div>
    </div>
  )
}

// Quien no ha entrado
export function Fuera({ lista, css }) {
  const aviso = lista.avisos.alta
  return (
    <div className={css.fuera}>
      <p className={css.cuando}>Coming soon <b>2027</b></p>
      <p className={css.que}>Entras con X y tus tuits deciden tu cargo. En 2027, la gente te dará un ministerio.</p>
      {!lista.entrando && <a id="entra" className="boton" href="/api/x">Entrar con X</a>}
      <p role="status" className={`${css.aviso} ${aviso?.mal ? 'mal' : ''}`}>{lista.entrando ? 'Entrando…' : aviso?.texto}</p>
      {!lista.entrando && <p className={css.nota}>{NOTAS.alta}</p>}
    </div>
  )
}

// Quien ya está en la lista. Lo mismo que Dentro.jsx, con los enlaces ordenados en una ficha
export function Dentro({ lista, baja, css }) {
  const { r, ocupado, avisos, abierto } = lista, { k, j, sitio, p } = r
  const pideSitio = sitio || abierto === 'sitio', pideTuit = !sitio && (abierto === 'cargo' || (!k && !r.busca)), faltaBuscar = !sitio && !k && r.busca
  const antes = pideSitio || pideTuit || faltaBuscar
  return (
    <div className={css.dentro}>
      <h2 id="puesto" tabIndex={-1}><span>Vas de número</span> <b>{r.n}</b> <span>en la lista</span></h2>
      <p className={css.cabeza} role="status">{lista.cabeza || (k ? enFrase(k) : r.busca ? 'Falta tu cargo. Una IA de OpenAI lee tu bio y tuits públicos tuyos, y no los guardamos.' : '')}</p>
      {pideSitio && <form noValidate onSubmit={alMandar('provincia', lista.situa)}>
        <label htmlFor="donde">¿En qué provincia vives? Sale en tu DNIA y en el mapa</label>
        <Provincias id="donde" defaultValue={p ?? ''} aria-describedby="falta" onInput={e => lista.escribe({ provincia: e.target.value })} />
        <button className="boton" disabled={ocupado}>Seguir</button>
        <Aviso id="falta" de={avisos.sitio} />
      </form>}
      {pideTuit && <form noValidate onSubmit={alMandar('tuit', lista.leeTuit)}>
        <label htmlFor="tuit">Pega el enlace de un tuit tuyo y te sale el cargo</label>
        <input id="tuit" name="tuit" type="url" placeholder="https://x.com/" autoComplete="off" required aria-describedby="lee" />
        <button className="boton" disabled={ocupado}>Dame un cargo</button>
        <Aviso id="lee" de={avisos.cargo} nota={NOTAS.cargo} />
      </form>}
      <fieldset className={css.acciones} disabled={ocupado}>
        {faltaBuscar && !lista.buscando && <button className="boton" type="button" onClick={lista.buscaMios}>Dame un cargo</button>}
        {!sitio && <button className={antes ? 'boton hueco' : 'boton'} type="button" onClick={lista.cuenta}>Contarlo en X</button>}
        {!sitio && <button className="boton hueco" type="button" onClick={baja}>Guardar el DNIA</button>}
      </fieldset>
      <p className={css.dicho} role="status">{lista.dicho}</p>
      {!j && <p className={css.vota}><a href="/api/x">Entra con X</a> para sellar tu DNIA y verlo también en el móvil.</p>}
      {!sitio && <p className={css.vota}>Las votaciones para darte un ministerio abren en 2027.{r.n !== 1 && <> Sigue a <a href="https://x.com/jgarcelan" target="_blank" rel="noopener">@jgarcelan</a> en X para saber cuándo.</>}</p>}
    </div>
  )
}

// Los trámites: cada cosa que se puede cambiar, con lo que hay ahora
export function Ficha({ lista, css }) {
  const { r, ocupado, abierto } = lista, { k, sitio, p } = r, boton = (hace, texto, mas) => <button className="enlace" type="button" onClick={hace} {...mas}>{texto}</button>
  return (
    <fieldset className={css.ficha} disabled={ocupado} aria-label="Cambiar tu DNIA">
      {!sitio && k && (r.otro || r.quedan > 0) && <p><span>Tu cargo</span>{r.otro && boton(lista.otroCargo, 'Otro cargo', { id: 'otro' })}{r.quedan > 0 && abierto !== 'cargo' && boton(() => lista.abre('cargo'), 'Pegar otro tuit')}</p>}
      {!sitio && p && <p><span>Vives en {PROVINCIAS[p]?.[1]}</span>{boton(() => lista.abre('sitio'), 'Cambiar provincia')}</p>}
      {!sitio && p && <p><span>{r.m ? 'Sales en el mapa' : 'No sales en el mapa'}</span><Link href={`/mapa?p=${p}`}>Ver el mapa</Link>{boton(() => lista.muestra(!r.m), r.m ? 'Quitarme' : 'Salir')}</p>}
      <p><span>Estás en la lista</span>{boton(lista.quita, 'Quitarme')}</p>
    </fieldset>
  )
}

export function Teaser({ css, children, cartel = '/portada.jpg' }) {
  const video = useRef(null), [quieto, ponQuieto] = useState(false)
  useEffect(() => { ponQuieto(video.current.paused) }, [])
  const empieza = () => { ponQuieto(false); video.current.focus(); video.current.play() }
  return (
    <section className={css.teaser} aria-label="Teaser">
      <video ref={video} src="/teaser.mp4" poster={cartel} width="1920" height="1080" controls={!quieto} playsInline preload="none" onPlay={() => ponQuieto(false)} onClick={quieto ? empieza : undefined} aria-label="Teaser de la República del Simcluster, 36 segundos, sin voz" />
      <div className={css.bajo}>
        <button className="boton hueco" type="button" onClick={empieza} style={{ visibility: quieto ? 'visible' : 'hidden' }}>Ver el teaser</button>
        {children}
      </div>
    </section>
  )
}

export function Proponer({ etapa, propone, css }) {
  const [texto, ponTexto] = useState(''), [mal, ponMal] = useState(''), [ocupado, ponOcupado] = useState(false), quedan = LARGO.max - cuenta(limpia(texto))
  const manda = async e => {
    e.preventDefault(); const f = new FormData(e.currentTarget), t = limpia(texto), no = pega(t); if (no) return ponMal(no)
    ponOcupado(true); ponMal(''); const fallo = await propone({ texto: t, etapa: f.get('etapa') || null }); ponOcupado(false); if (fallo) ponMal(fallo); else ponTexto('')
  }
  return (
    <form className={css.proponer} noValidate onSubmit={manda}>
      <div className={css.campoIdea}><label htmlFor="idea">Tu idea</label>
        <textarea id="idea" rows={4} value={texto} aria-describedby="cabe" onChange={e => { ponTexto(e.target.value); ponMal('') }} /></div>
      <div className={css.campoEtapa}><label htmlFor="de">Etapa</label>
        <select id="de" name="etapa" defaultValue={etapa === 'otra' ? '' : etapa}>
          <option value="">{OTRA}</option>
          {ETAPAS.map(e => <option key={e.id} value={e.id}>{e.n}. {e.titulo}</option>)}
        </select></div>
      <button className="boton" disabled={ocupado}>Proponer</button>
      <p id="cabe" role="status" className={mal ? 'mal' : ''}>{mal || (quedan < 0 ? `Sobran ${-quedan} caracteres.` : texto ? `Quedan ${quedan} caracteres.` : 'Sale con tu arroba. Sin enlaces ni menciones, y tres al día como mucho.')}</p>
    </form>
  )
}

export function Filtros({ i, css }) {
  return (
    <div className={css.filtros}>
      <div><label htmlFor="ver">Ver las de</label>
        <select id="ver" value={i.etapa} onChange={e => i.mira(e.target.value)}>
          <option value="">Todas las etapas ({i.cuantas('')})</option>
          {ETAPAS.map(e => <option key={e.id} value={e.id}>{e.n}. {e.titulo} ({i.cuantas(e.id)})</option>)}
          <option value="otra">{OTRA} ({i.cuantas('otra')})</option>
        </select></div>
      <div><label htmlFor="orden">Orden</label>
        <select id="orden" value={i.orden} onChange={e => i.ponOrden(e.target.value)}><option value="firmas">Más firmadas</option><option value="nuevas">Más nuevas</option></select></div>
    </div>
  )
}

// Los botones de una idea
export function Manejo({ i, yo, modera, firma, retira, h, clase }) {
  return (
    <fieldset disabled={h.ocupado}>
      {!i.mia && (i.firmada
        ? <button className="enlace" type="button" onClick={() => h.haz(() => firma(i, false))}>Quitar mi firma</button>
        : <button className={clase} type="button" onClick={() => yo ? h.haz(() => firma(i, true)) : h.ponDice(<><a href="/api/x">Entra con X</a> para firmar.</>)}>Firmar</button>)}
      {(i.mia || modera) && (h.seguro
        ? <><button className="enlace" type="button" onClick={() => h.haz(() => retira(i))}>{i.firmas ? `Sí, retirarla con ${i.firmas === 1 ? 'su firma' : `sus ${i.firmas} firmas`}` : 'Sí, retirarla'}</button><button className="enlace" type="button" onClick={() => h.ponSeguro(false)}>No</button></>
        : <button className="enlace" type="button" onClick={() => h.ponSeguro(true)}>Retirar</button>)}
    </fieldset>
  )
}

export const PIE = {
  menos: <>Esto es una broma de <a href="https://x.com/jgarcelan">@jgarcelan</a>. No tiene que ver con el Gobierno de España y el DNIA no sirve para identificarse: sale del <a href="https://x.com/alvarombt/status/2135344853630259272">DNI open source de @alvarombt</a>. Si te han apuntado y no quieres, díselo a @jgarcelan.</>,
  mas: <>Música: <a href="https://freesound.org/people/UNIVERSFIELD/sounds/704530">«Path To Victory»</a>, de UNIVERSFIELD, <a href="https://creativecommons.org/licenses/by/4.0/deed.es">CC BY 4.0</a>, recortada. Las fotos de perfil son de X. Las de quien aún no ha entrado las sirve <a href="https://unavatar.io">Unavatar</a>. Límites provinciales del Instituto Geográfico Nacional, CC BY 4.0.</>,
}
export const useDescarga = lista => {
  const lienzo = useRef(null)
  const baja = () => lienzo.current.toBlob(b => {
    const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: `dnia-${lista.r.a}.png` }).click()
    setTimeout(() => URL.revokeObjectURL(u), 5000)
  }, 'image/png')
  return [lienzo, baja]
}
