'use client'
import Link from 'next/link'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { embajada } from '../../lib/comun/embajadas.js'
import { mismaArroba, quieto, refresca, useYo } from '../comun/sesion.js'
import { Titular } from '../diseno/Titular.jsx'
import { Busca } from './Busca.jsx'
import { Caras } from './Caras.jsx'
import { Censo } from './Censo.jsx'
import { Ficha } from './Ficha.jsx'
import { DIBUJOS, embajadas, ESTRECHA, FALTA, FUERA, mueve, nombre, RAROS, SITIOS, VISTA } from './provinciasDelMapa.js'
import { Lienzo, Rotulos, Tierra } from './Territorio.jsx'
import css from './mapa.module.css'

const raro = p => RAROS.indexOf(p), varias = (n, una, otras) => n === 1 ? una : otras
const ESTRECHO = '(max-width:860px)', RECORTADO = '(max-width:700px)' // hasta dónde llega la hoja que sube desde abajo, y desde dónde va el dibujo recortado

function resume(por) {
  const fuera = por.get(FUERA) ?? [], lejos = fuera.length, abiertas = embajadas(fuera.filter(g => g.e)).length, sin = por.get(FALTA)?.length ?? 0, ids = [...por.keys()].filter(p => !RAROS.includes(p)), n = ids.length, dentro = ids.reduce((s, p) => s + por.get(p).length, 0)
  if (!dentro) return 'Están las 52 provincias por repoblar.'
  return [
    `${varias(dentro, 'Vive una persona', `Viven ${dentro} personas`)} en ${varias(n, 'una provincia', `${n} provincias`)}${lejos ? ` y ${varias(lejos, 'una', lejos)}, fuera de España${abiertas ? `, con gente en ${varias(abiertas, 'una embajada', `${abiertas} embajadas`)}` : ''}` : ''}.`,
    sin > 0 && `${varias(sin, 'Una está', `${sin} están`)} sin empadronar.`,
    n < 52 ? `${varias(52 - n, 'Queda una', `Quedan ${52 - n}`)} por repoblar.` : 'No queda ninguna vacía.',
  ].filter(Boolean).join(' ')
}

// El mapa de la gente. Lo que se mira va en la dirección (/mapa?p=28), para poder compartirlo
export function Mapa() {
  const [gente, ponGente] = useState(null), [falla, ponFalla] = useState(false), [ahora, ponAhora] = useState(''), [busco, ponBusco] = useState(''), [pais, ponPais] = useState(''), [letras, ponLetras] = useState(false), [cerca, ponCerca] = useState(false), [entera, ponEntera] = useState(false), [llega, ponLlega] = useState(null)
  const mia = useYo(), svg = useRef(null), marco = useRef(null), vuelo = useRef(null), tocado = useRef(false)
  const turnos = useRef(new Map()), cuando = g => turnos.current.get(g.a) ?? 0 // en qué momento de la entrada sale cada cual, de 0 a 1. Quien llegue después no espera
  const soyYo = g => mismaArroba(g.a, mia?.a)

  useEffect(() => {
    const p = new URLSearchParams(location.search).get('p') ?? ''; if (Object.hasOwn(SITIOS, p)) ponAhora(p); refresca()
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => ponLetras(true)) // el sitio de las fotos depende de lo que ocupan los nombres
  }, [])

  useEffect(() => { // se pregunta cada medio minuto, por si llega alguien
    let vale = true, antes = '', habia = null
    const trae = async () => {
      try {
        const r = await fetch('/api/mapa', { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw r.status
        const l = (await r.json()).gente, f = JSON.stringify(l); if (!vale || f === antes) return
        if (!habia) { turnos.current = new Map(l.map((g, i) => [g.a, i / l.length])); setTimeout(() => turnos.current.clear(), 2600) }
        const nueva = habia && l.findLast(g => !habia.has(g.a)); antes = f; habia = new Set(l.map(g => g.a)); ponGente(l); if (nueva) ponLlega(nueva)
      } catch { if (vale && !antes) ponFalla(true) }
    }
    trae(); const reloj = setInterval(() => { if (!document.hidden) trae() }, 3e4)
    return () => { vale = false; clearInterval(reloj) }
  }, [])

  // Provincia → quién vive. Primero, donde más gente hay; dentro de cada una, tú
  const por = useMemo(() => {
    const m = Map.groupBy(gente ?? [], g => g.p ?? FALTA)
    const ids = [...m.keys()].sort((a, b) => raro(a) - raro(b) || m.get(b).length - m.get(a).length || nombre(a).localeCompare(nombre(b), 'es', { numeric: true }))
    return new Map(ids.map(p => [p, m.get(p).sort((a, b) => soyYo(b) - soyYo(a))]))
  }, [gente, mia])

  const mira = (p, a = '', e = '') => { tocado.current = true; ponAhora(p); ponBusco(a); ponPais(e); history.replaceState(null, '', p ? `/mapa?p=${p}` : '/mapa') }
  const cierra = () => {
    const p = ahora; mira('')
    requestAnimationFrame(() => { const b = document.getElementById(`c${p}`); b?.focus({ preventScroll: true }); if (b?.matches(':focus-visible')) b.scrollIntoView({ block: 'nearest' }) }) // con el dedo o el ratón, el mapa se queda donde estaba
  }
  useEffect(() => { const f = e => { if (e.key === 'Escape' && ahora) cierra() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [ahora])

  // El mapa se acerca a la provincia elegida. En el móvil, además, sube hasta la barra, porque la hoja de la provincia tapa la mitad de abajo
  useLayoutEffect(() => {
    const coloca = () => {
      const v = vuelo.current, estrecho = matchMedia(ESTRECHO).matches, corta = matchMedia(RECORTADO).matches; ponEntera(corta); ponCerca(!!ahora); if (!ahora) { v.style.transform = ''; return }
      const { x: vx, y: vy, w } = corta ? ESTRECHA : VISTA, [dx, dy, t] = corta ? mueve(ahora) : [0, 0, 1], s = v.offsetWidth / w, c = document.getElementById(`p${ahora}`).getBBox(), x = ((c.x + c.width / 2) * t + dx - vx) * s, y = ((c.y + c.height / 2) * t + dy - vy) * s
      // De cerca, la letra tiene que poder leerse también en una pantalla estrecha
      const k = corta ? 1.42 / s : Math.min(RAROS.includes(ahora) ? 1.8 : 3, Math.max(1.6, Math.min(v.offsetWidth * .4 / (c.width * s), v.offsetHeight * .42 / (c.height * s))))
      v.style.transform = `translate(${v.offsetWidth / 2 - x * k}px,${v.offsetHeight * (estrecho ? .36 : .5) - y * k}px) scale(${k})`
      if (estrecho) scrollTo({ top: marco.current.getBoundingClientRect().top + scrollY - 72, behavior: tocado.current && !quieto() ? 'smooth' : 'instant' })
    }
    let ancho = innerWidth // en el móvil, el alto cambia al esconderse la barra del navegador, y ahí no hay que mover nada
    const otra = () => { if (innerWidth === ancho && matchMedia(ESTRECHO).matches) return; ancho = innerWidth; coloca() }
    coloca(); addEventListener('resize', otra); return () => removeEventListener('resize', otra)
  }, [ahora])
  const alza = e => { const p = e.pointerType === 'mouse' && e.type !== 'pointerleave' ? e.target.closest('[data-p]')?.dataset.p : null; for (const x of marco.current.querySelectorAll('svg [data-p]')) x.toggleAttribute('data-alza', x.dataset.p === p) }

  const saca = gente && mia !== undefined && !mia?.j && <Link className="boton" href="/">{mia ? 'Sella tu DNIA' : 'Saca tu DNIA'}</Link>
  return (
    <main className={`noche ${css.pagina}`}>
      <div className={css.titulo}><Titular>Quién vive en cada provincia</Titular></div>
      <div className={css.tablero}>
        <Busca gente={gente} por={por} elige={mira} />
        <div className={css.marco} ref={marco} onClick={e => mira(e.target.closest('[data-p]')?.dataset.p ?? '')} onPointerOver={alza} onPointerLeave={alza}>
          <Lienzo vuelo={vuelo} className={css.vuelo} ref={svg} aria-label="Mapa de las 52 provincias, con la foto de quien vive en cada una. Para verlas todas, elige una en la lista o búscala.">
            <Tierra por={por} elegida={ahora} soyYo={soyYo} cuando={cuando} cerca={cerca} />
            <Rotulos key={`r${cerca}`} por={por} elegida={ahora} soyYo={soyYo} cerca={cerca} conFotos />
            {letras && <Caras key={`c${cerca}${entera}`} svg={svg} por={por} soyYo={soyYo} cuando={cuando} cerca={cerca} entera={entera && !cerca} />}
          </Lienzo>
          {llega && <Llega key={llega.a} g={llega} mira={mira} quita={() => ponLlega(null)} />}
        </div>
        <section className={`hoja ${css.lista} ${gente && ahora ? css.tapada : ''}`} aria-label="Dónde vive la gente">
          <p className={css.resumen} role="status">{gente ? resume(por) : falla ? 'No se ha podido cargar quién vive en cada una. Recarga la página.' : 'Contando a la gente…'}</p>
          <p className={css.lleva}><Link href="/embajadas">Ver las embajadas</Link></p>
          {saca}
          {por.size > 0 && <Censo por={por} soyYo={soyYo} mira={mira} />}
        </section>
        {gente && ahora && <Ficha p={ahora} gente={por.get(ahora) ?? []} soyYo={soyYo} busco={busco} pais={pais} enfoca={tocado.current} entra={saca} cierra={cierra} />}
      </div>
    </main>
  )
}

// Quien se apunta mientras se está mirando. Sale en su provincia y se dice quién es
function Llega({ g, mira, quita }) {
  useEffect(() => { const t = setTimeout(quita, 12e3); return () => clearTimeout(t) }, [])
  return <p role="status" className={css.llega}><button type="button" onClick={e => { e.stopPropagation(); quita(); mira(g.p ?? FALTA, g.a) }}><b>@{g.a}</b> {g.e ? `acaba de llegar a la embajada en ${embajada(g.e)}` : g.p === FUERA ? 'acaba de llegar, y vive fuera' : g.p ? `acaba de empadronarse en ${nombre(g.p)}` : 'acaba de llegar'}</button></p>
}
