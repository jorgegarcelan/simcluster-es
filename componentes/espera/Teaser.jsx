import { useEffect, useRef, useState } from 'react'
import css from './portada.module.css'

// Con JavaScript, un botón grande en lugar de los mandos del navegador hasta que se pone en marcha
export function Teaser() {
  const video = useRef(null), [quieto, ponQuieto] = useState(false)
  useEffect(() => { ponQuieto(video.current.paused) }, [])
  const empieza = () => { ponQuieto(false); video.current.focus(); video.current.play() }

  return (
    <section className={css.teaser} aria-labelledby="teaser">
      <div>
        <h2 id="teaser">El teaser</h2>
        <p>Dura 36 segundos y no hay voz.</p>
        <button className="boton hueco" type="button" onClick={empieza} style={{ visibility: quieto ? 'visible' : 'hidden' }}>Ver el teaser</button>
      </div>
      <video ref={video} src="/teaser.mp4" poster="/cartel.jpg" width="1920" height="1080" controls={!quieto} playsInline preload="none" onPlay={() => ponQuieto(false)} onClick={quieto ? empieza : undefined} aria-label="Teaser de la República del Simcluster, 36 segundos, sin voz" />
    </section>
  )
}
