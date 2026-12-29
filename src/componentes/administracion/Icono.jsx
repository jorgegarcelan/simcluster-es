import css from './panel.module.css'

// Los del menú, uno por sección, con el nombre que lleva en la dirección. Todos en una caja de 24 y con el mismo trazo
const TRAZOS = {
  '': 'M4 11.5L12 4.5L20 11.5M6 10V19.5H18V10M10 19.5V14.5H14V19.5',
  personas: 'M3 5.5H21V18.5H3ZM6 15.5C6.3 14 7.2 13.3 8.5 13.3S10.7 14 11 15.5M8.5 10.8A1.4 1.4 0 1 0 8.5 8A1.4 1.4 0 0 0 8.5 10.8ZM14.5 10H18M14.5 14H18', // un DNIA
  equipo: 'M12 3.5L19 6V11.5C19 15.8 16.3 19 12 20.5C7.7 19 5 15.8 5 11.5V6ZM9 11.8L11.2 14L15 10',
  concursos: 'M8 4.5H16V10A4 4 0 0 1 8 10ZM8 6.5H4.5C4.5 9.3 5.8 10.8 8.2 11M16 6.5H19.5C19.5 9.3 18.2 10.8 15.8 11M12 14V19.5M8.5 19.5H15.5',
  ideas: 'M9.5 17V15.8C9.5 14.8 8.8 14.1 8.1 13.4A5.5 5.5 0 1 1 15.9 13.4C15.2 14.1 14.5 14.8 14.5 15.8V17ZM10 20.5H14',
  registro: 'M6 3.5H18V20.5H6ZM9.5 8H14.5M9.5 12H14.5M9.5 16H12.5',
  estado: 'M3 12H7L10 5.5L14 18.5L17 12H21',
  busca: 'M10 16.5A6.5 6.5 0 1 0 10 3.5A6.5 6.5 0 0 0 10 16.5ZM15 15L21 21',
  vuelve: 'M20 12H4.5M10.5 6L4.5 12L10.5 18',
}
export const Icono = ({ de }) => <svg className={css.icono} viewBox="0 0 24 24" aria-hidden="true"><path d={TRAZOS[de]} /></svg>
