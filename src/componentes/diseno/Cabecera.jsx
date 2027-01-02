import { Titular } from './Titular.jsx'
import css from './cabecera.module.css'

// Lo de arriba de cada página: el título sobre la noche y, a la derecha, el grabado de su sección. de: cuál, de los de public/menu. dice: la frase de debajo. dibujo: lo que va en vez del grabado, si la página tiene algo suyo que enseñar
// logo: el de la institución, si la página es de una. En el móvil no cabe y no sale
// fondo: lo mismo, pero por detrás de todo
// titulo: si es texto, va en un Titular; si no, es ya el h1 de la página
// Sin título solo pone el fondo, para las páginas que lo llevan escrito en un papel: el papel sube y lo pisa
export function Cabecera({ de, titulo, dice, dibujo, fondo, logo, children }) {
  return (
    <div className={`noche ${css.cabecera} ${titulo ? '' : css.sola}`} style={de && { '--grabado': `url(/menu/ancha-${de}.webp)` }}>
      {fondo}
      {logo && <div className={css.logo}>{logo}</div>}
      {titulo && <div className={css.texto}>
        {typeof titulo === 'string' ? <Titular>{titulo}</Titular> : titulo}
        {dice && <div className={css.dice}>{dice}</div>}
        {children}
      </div>}
      {dibujo && <div className={css.dibujo}>{dibujo}</div>}
    </div>
  )
}
