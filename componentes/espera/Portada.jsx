'use client'
import Link from 'next/link'
import { useRef } from 'react'
import { Ajeno } from './Ajeno.jsx'
import { Alta } from './Alta.jsx'
import { AVotar } from './AVotar.jsx'
import { Dentro } from './Dentro.jsx'
import { Dnia } from './Dnia.jsx'
import { Teaser } from './Teaser.jsx'
import { useLista } from './useLista.jsx'
import css from './portada.module.css'

// ajena: el DNIA de otra persona, en /u/arroba-código
export function Portada({ ajena = null }) {
  const lista = useLista(ajena), lienzo = useRef(null)
  const baja = () => lienzo.current.toBlob(b => {
    const u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: `dnia-${lista.r.a}.png` }).click()
    setTimeout(() => URL.revokeObjectURL(u), 5000)
  }, 'image/png')

  return (
    <>
      <main className={css.portada}>
        <div className={css.titulo}>
          <h1>República del&nbsp;Simcluster</h1>
          <p className={css.cuando}>Coming soon 2027</p>
          <p className={css.que}>Entras con X y tus tuits deciden tu cargo. En 2027, la gente te dará un ministerio.</p>
          <p className={css.almapa}><Link href="/mapa">Mira quién vive en cada provincia</Link></p>
          <AVotar />
        </div>
        <Dnia ref={lienzo} d={lista.d} golpe={lista.golpe} foco={lista.foco} />
        <div className={css.lista}>
          {lista.r ? <Dentro key={lista.r.a} lista={lista} baja={baja} /> : <>
            {lista.otra && <Ajeno de={lista.otra} conocida={lista.conocida} />}
            {!lista.conocida && <Alta lista={lista} />}
          </>}
        </div>
        <Teaser />
      </main>
      <footer className={css.pie}>
        <p className={css.menos}>Esto es una broma de <a href="https://x.com/jgarcelan">@jgarcelan</a>. No tiene que ver con el Gobierno de España y el DNIA no sirve para identificarse: sale del <a href="https://x.com/alvarombt/status/2135344853630259272">DNI open source de @alvarombt</a>. Si te han apuntado y no quieres, díselo a @jgarcelan.</p>
        <p className={css.mas}>Música: <a href="https://freesound.org/people/UNIVERSFIELD/sounds/704530">«Path To Victory»</a>, de UNIVERSFIELD, <a href="https://creativecommons.org/licenses/by/4.0/deed.es">CC BY 4.0</a>, recortada. Las fotos de perfil son de X. Las de quien aún no ha entrado las sirve <a href="https://unavatar.io">Unavatar</a>. Límites provinciales del Instituto Geográfico Nacional, CC BY 4.0.</p>
      </footer>
    </>
  )
}
