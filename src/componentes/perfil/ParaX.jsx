import { useEffect, useRef, useState } from 'react'
import { fuentes } from '../../lib/comun/dnia.js'
import { cabecera, retrato } from '../../lib/comun/perfilDeX.js'
import { useFoto } from '../comun/useFoto.js'
import { Tramos } from '../diseno/Tramos.jsx'
import { Parte } from '../panel/piezas.jsx'
import css from './paraX.module.css'

const FORMAS = [['grabada', 'Grabada'], ['tal', 'Tal cual']]
// El enlace a lo que pinta «pinta», en PNG. Mientras se hace otra, sigue la de antes
function useImagen(pinta, cambia) {
  const [u, pon] = useState()
  useEffect(() => { if (!cambia[0]) return; let vale = true; const cv = document.createElement('canvas'); pinta(cv); cv.toBlob(b => vale && pon(URL.createObjectURL(b)), 'image/png'); return () => { vale = false } }, cambia)
  useEffect(() => () => { if (u) URL.revokeObjectURL(u) }, [u])
  return u
}

// El retrato y la cabecera, para que se los ponga en X, montados como se van a ver allí. d: lo que pone en su DNIA
// Van en <img> y no en un lienzo: así también se guardan dejando el dedo encima, que en el móvil es como se llega antes al carrete
export function ParaX({ d }) {
  const ref = useRef(null), [cerca, ponCerca] = useState(false), [forma, ponForma] = useState('grabada'), foto = useFoto(cerca && d.arroba, d.ver), { arroba, cargo, provincia, pais } = d
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fuentes().then(() => ponCerca(true)) } }, { rootMargin: '400px' }); o.observe(ref.current); return () => o.disconnect() }, [])
  const suya = useImagen(cv => retrato(cv, { arroba, foto, grabada: forma === 'grabada' }), [cerca, arroba, foto, forma]), banda = useImagen(cv => cabecera(cv, { cargo, provincia, pais }), [cerca, cargo, provincia, pais])
  return (
    <Parte id="retrato" titulo="Para tu perfil de X" clase={css.dos}>
      <div className={css.muestra} ref={ref}>
        <div className={css.banda}>{banda && <img src={banda} width="1500" height="500" alt={`Cabecera para X${cargo ? `, con tu cargo: ${cargo}` : ''}`} />}</div>
        <div className={css.foto}>{suya && <img src={suya} width="800" height="800" alt="Tu foto con el aro de la República" />}</div>
        <p className={css.quien}><b>@{arroba}</b>{cargo}</p>
        <p className={css.post} aria-hidden="true">{suya && <img src={suya} width="40" height="40" alt="" />}<span>Así se te ve al lado de un tuit</span></p>
      </div>
      <div className={css.mandos}>
        {foto && <Tramos nombre="Tu foto" rotulo opciones={FORMAS} vale={forma} pon={ponForma} />}
        <div className={css.guarda}>
          <a className="boton" href={suya} download={`retrato-${arroba}.png`}>Guardar la foto</a>
          <a className="boton hueco" href={banda} download={`cabecera-${arroba}.png`}>Guardar la cabecera</a>
        </div>
        <p>Desde aquí no podemos cambiar nada en tu cuenta. Guárdalas y súbelas tú en <a href="https://x.com/settings/profile" target="_blank" rel="noopener">«Editar perfil»</a>.</p>
      </div>
    </Parte>
  )
}
