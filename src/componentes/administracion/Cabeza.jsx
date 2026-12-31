import css from './panel.module.css'

// Lo de arriba de cada sección: el título sobre la noche, con un grabado, como en las páginas de la web. de: cuál, de los de public/menu. dice: la frase de debajo. antes: lo que va encima del título. children: lo que se elige ahí, a la derecha
export const Cabeza = ({ de, titulo, dice, antes, children }) => (
  <header className={`noche ${css.cabeza}`} style={{ '--grabado': `url(/menu/ancha-${de}.webp)` }}>
    <div>{antes}<h1>{titulo}</h1>{dice && <p>{dice}</p>}</div>
    {children}
  </header>
)
