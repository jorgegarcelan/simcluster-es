import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { FORMATOS } from '../../lib/comun/bases.js'
import { cambiaDibujos, conOtroNombre, esDinero, loQuePide, pegaEn, PORQUE, queFalta } from '../../lib/comun/concursos.js'
import { cuenta, limpia, pega } from '../../lib/comun/textoDeIdea.js'
import { useBorrador } from '../comun/participa.js'
import { deFichero } from './encoge.js'
import { Taller } from './Taller.jsx'
import css from './concursos.module.css'

const OTRO_NOMBRE = 'Tus dibujos llevan impreso otro nombre. Dibújalos otra vez, quítalos o vuelve a poner el de antes.'

// yo: quién eres, para poner tu cara en el billete si lo dibujas en el taller
export function Presentarse({ c, yo, presenta }) {
  const [texto, ponTexto] = useBorrador(`${c.id}-texto`), [porque, ponPorque] = useBorrador(`${c.id}-porque`), [mal, ponMal] = useState(''), [ocupado, ponOcupado] = useState(false)
  const [l, ponL] = useState([]), [abriendo, ponAbriendo] = useState(false), [encima, ponEncima] = useState(false), [taller, ponTaller] = useState(false), suelta = useId(), boton = useRef(null), quedan = c.imagenes - l.length, falta = queFalta(c, l.length)

  // Las que no se pueden abrir se quedan fuera, y se dice cuáles
  const anade = async ficheros => {
    const caben = [...ficheros].slice(0, quedan); if (!caben.length) return
    ponAbriendo(true); ponMal(''); const hechas = await Promise.all(caben.map(f => deFichero(f).catch(() => null))); ponAbriendo(false); ponL(l => [...l, ...hechas.filter(Boolean)].slice(0, c.imagenes))
    const no = caben.filter((_, i) => !hechas[i]).map(f => f.name); if (no.length) ponMal(`No se ha podido abrir ${no.join(', ')}. Valen en ${FORMATOS}.`); else if (ficheros.length > caben.length) ponMal(`Caben ${c.imagenes} imágenes. Las demás no se han puesto.`)
  }
  const ponDibujos = hechas => { const caben = c.imagenes - l.filter(i => !i.nombre).length; flushSync(() => { ponL(l => cambiaDibujos(l, hechas, c.imagenes)); ponMal(hechas.length > caben ? `Caben ${c.imagenes} imágenes. Las demás no se han puesto.` : '') }) }
  const cierraTaller = () => { ponTaller(false); if (document.activeElement === document.body) boton.current.focus() } // si ya no está el botón que lo abrió, el foco pasa a «Presentarme»
  const quita = (i, ul) => { flushSync(() => { ponL(l.filter(x => x !== i)); ponMal('') }); if (!ul.contains(document.activeElement)) ul.querySelector('input').focus() } // si se va el botón que se ha pulsado, el foco pasa a «Poner más»
  const manda = async e => {
    e.preventDefault(); const t = limpia(texto), p = limpia(porque), no = pegaEn(c, t) ?? (p && pega(p, PORQUE)); if (no) return ponMal(no)
    if (falta) return ponMal(`Falta por poner ${falta}.`)
    if (conOtroNombre(l, t)) return ponMal(OTRO_NOMBRE)
    ponOcupado(true); ponMal(''); const fallo = await presenta({ texto: t, porque: p, imagenes: l.map(i => i.datos) }); ponOcupado(false); if (fallo) ponMal(fallo); else { ponTexto(''); ponPorque('') }
  }
  const sobran = [[texto, c.largo], [porque, PORQUE]].map(([v, { max }]) => cuenta(limpia(v)) - max).find(n => n > 0)

  return <>
    <form id="presentarse" tabIndex={-1} className={css.presentarse} noValidate onSubmit={manda}>
      <label htmlFor="texto">{c.pide}</label>
      <input id="texto" type="text" autoComplete="off" value={texto} aria-describedby="nota" onChange={e => { ponTexto(e.target.value); ponMal('') }} />

      {c.imagenes && <fieldset className={css.disenos} disabled={ocupado} data-encima={encima || undefined} onDragOver={e => { e.preventDefault(); if (quedan) ponEncima(true) }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) ponEncima(false) }} onDrop={e => { e.preventDefault(); ponEncima(false); anade(e.dataTransfer.files) }}>
        <legend>Tus diseños <span>({c.caras && `${c.caras.join(' y ')}, `}hasta {c.imagenes} imágenes)</span></legend>
        <ul>
          {l.map((i, n) => <li key={n}><img src={i.url} alt={c.caras?.[n] ? '' : `Imagen ${n + 1}`} />{c.caras?.[n] && <span>{c.caras[n]}</span>}<button className="redondo" type="button" aria-label={`Quitar la imagen ${n + 1}`} onClick={e => quita(i, e.currentTarget.closest('ul'))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg></button></li>)}
          {quedan > 0 && <li className={css.pon}>
            <input id={suelta} className="oculto" type="file" accept="image/*" multiple onChange={e => { anade(e.target.files); e.target.value = '' }} />
            <label htmlFor={suelta}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>{abriendo ? 'Abriendo…' : falta ? `Pon ${falta}` : l.length ? 'Poner más' : 'Elige imágenes o suéltalas aquí'}</label>
          </li>}
        </ul>
        {quedan > 2 && (esDinero(c) ? <p>¿No tienes ninguna? <button className="enlace" type="button" onClick={() => ponTaller(true)}>Dibújalas en el taller</button>{c.plantillas && <> o <a href="#plantillas">baja una plantilla</a></>}</p>
          : c.plantillas && <p>¿No tienes ninguna? <a href="#plantillas">Baja una plantilla</a></p>)}
      </fieldset>}

      <label htmlFor="porque">{c.explica ?? 'Por qué'} <span>(si quieres)</span></label>
      <textarea id="porque" rows={3} value={porque} aria-describedby="nota" onChange={e => { ponPorque(e.target.value); ponMal('') }} />
      <button ref={boton} className="boton" disabled={ocupado || abriendo}>{ocupado ? 'Presentando…' : 'Presentarme'}</button>
      <p id="nota" role="status" className={mal ? 'mal' : ''}>{mal || (sobran ? `Sobran ${sobran} caracteres.` : `Sale con tu arroba. El ${loQuePide(c)}, hasta ${c.largo.max} caracteres. ${c.imagenes ? 'Las imágenes tienen que ser tuyas. ' : ''}Una IA externa lo revisa todo antes de publicarlo.`)}</p>
      {mal === OTRO_NOMBRE && <button className="boton hueco" type="button" onClick={() => ponTaller(true)}>Volver al taller</button>}
    </form>
    {taller && <Taller c={c} yo={yo} llama={texto} ponLlama={t => { ponTexto(t); ponMal('') }} cierra={cierraTaller} pon={ponDibujos} />}
  </>
}
