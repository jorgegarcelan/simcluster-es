import { cuando, enSuPost, resultado, rutaDeEncuesta, votos } from '../../lib/comun/barometro.js'
import { Va } from '../comun/Va.jsx'
import { Cabeza } from './Cabeza.jsx'
import { Confirma, useRetira } from './Cosa.jsx'
import { useRenglones } from './useRenglones.jsx'
import { Estado, useTrae } from './useTrae.jsx'
import css from './panel.module.css'

// Las encuestas del barómetro del CIX: cuándo se ha mirado X y las que hay, también las retiradas. De la que está abierta tampoco se sabe aquí quién va ganando
export function Barometro({ ahora }) {
  const { r, falla, pide } = useTrae('barometro'), [retira, aviso] = useRetira('administracion/barometro', pide), { ocupado, haz, fila } = useRenglones('administracion/barometro', pide)
  if (!r || falla) return <><Cabeza de="estado" titulo="Barómetro" /><section className={`hoja ${css.papel}`} aria-label="Barómetro"><Estado falla={falla} r={r} pide={pide} /></section></>
  const mal = r.mirada > (r.bien ?? '')
  return <>
    <Cabeza de="estado" titulo="Barómetro" />
    {aviso}
    <section className={`hoja ${css.papel}`} aria-label="La lectura de X">
      <fieldset aria-disabled={ocupado}>
        {fila('lectura', 'Última lectura de X', !r.clave ? <><b>Falta la clave</b><span>Hasta que esté puesta en Vercel, la web no puede encontrar ninguna encuesta.</span></>
          : !r.cuenta ? <><b>No se sabe cuál es tu cuenta</b><span>Cierra la sesión y entra otra vez con X.</span></>
          : <>{r.bien ? mayuscula(cuando(r.bien, ahora)) : 'Todavía ninguna'}<span>{mal && <b>La última vez X no contestó bien. </b>}Se mira sola cada cuarto de hora si alguien entra en la página, y una vez cada noche. Encuentra las encuestas de tu cuenta que dicen «barómetro del CIX».</span></>,
        r.clave && r.cuenta && <button className="boton hueco" type="button" onClick={() => haz('lectura', 'PUT', {}, 'Hecho.', { mientras: 'Mirando en X…' })}>Mirar ahora</button>)}
      </fieldset>
      {!r.encuestas.length && <p role="status">No hay ninguna encuesta.</p>}
    </section>
    {r.encuestas.length > 0 && <ul className={`${css.cosas} ${css.tablero}`}>{r.encuestas.map(e => <Una key={e.id} e={e} ahora={ahora} retira={retira} />)}</ul>}
  </>
}
const mayuscula = t => t[0].toUpperCase() + t.slice(1)

const Una = ({ e, ahora, retira }) => (
  <li className="hoja">
    <p><b>{e.retirada ? 'Retirada' : e.cerrada ? 'Con resultado' : Date.parse(e.hasta) > ahora ? 'Abierta' : 'Falta el resultado'}</b></p>
    <p className={css.apoyos}><b>{e.votos}</b> {e.votos === 1 ? 'voto' : 'votos'}</p>
    <div className={css.que}>
      <h3>{e.pregunta}</h3>
      <p>{e.cerrada ? resultado(e).map(r => `${r.que}, ${r.parte}`).join('. ') : e.opciones.map(([que]) => que).join('. ')}</p>
      <p><Va a={enSuPost(e.id)}>Verla en X</Va>{e.cerrada && !e.retirada && <>{' · '}<Va a={rutaDeEncuesta(e.id)}>Ver su página</Va></>}</p>
    </div>
    <div className={css.pie}><p>{e.retirada ? <>Retirada {cuando(e.retirada, ahora)}</> : `${Date.parse(e.hasta) <= ahora ? 'Se cerró' : 'Se cierra'} ${cuando(e.hasta, ahora)}`}</p>
      {!e.retirada && <Confirma haz={() => retira(e, `Has retirado «${e.pregunta}».`)}>Sí, con {votos(e.votos)}</Confirma>}</div>
  </li>
)
