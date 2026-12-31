import css from './objeto.module.css'

// Las secciones de la barra, cada una con su objeto: el pulso, la tierra, la papeleta, el libro y el sello. Van siempre con su nombre al lado
const DIBUJOS = {
  estado: <><rect width="24" height="24" className={css.noche} /><path className={css.pulso} d="M3 13.2H7.4L9.6 7.2L13.4 17.4L15.8 11.4L16.8 13.2H21" /></>,
  mapa: <><rect width="24" height="24" className={css.mar} /><path className={css.tierra} d="M3.2 5.4L3.5 6.3L3.4 6.9L3.7 7.1L3.5 8.1L4.5 7.6V8.2L5.6 8.3L6.8 8.1L7.3 8.8L6.2 9.8L6.4 11.1L6 12.4H5.2L6 13.7L5.4 14.7L6 15.3L5.1 16.5L5.2 17.2L6.6 17.7L7.1 19L7.9 19.6L8.7 18.8L9.9 18.2L12.4 18.3L13.4 18.2L14.1 17L15.5 16.5L15.8 15.1L16.9 14.2L16.2 13.7L16 12.7L17.2 10.6L17.9 9.7L19.4 9.1L20.9 7.7L21 7L19.9 7L18.3 6.9L18.1 6.4L17.2 6.2L16.2 6.6L14.4 5.8L13.7 5.3L11.7 5.4L9.7 5.3L7.9 4.7L6.1 4.9L5.3 4.4L4.4 4.8L4.6 5.2Z" /></>,
  voto: <><rect width="24" height="24" className={css.rojo} /><path className={css.papel} d="M6.4 3.4L17 2.8L17.8 16H7.2Z" /><path className={css.equis} d="M9.6 6.6L14.4 11.4M14.4 6.4L9.6 11.6" /><path className={css.urna} d="M2 15H22V24H2Z" /><path className={css.ranura} d="M5 15H19" /></>,
  gobierno: <><rect width="24" height="24" className={css.piel} /><path className={css.lomo} d="M0 0H4.6V24H0Z" /><path className={css.oro} d="M7.2 3.6H20.4V20.4H7.2ZM4.6 0V24" /><path className={css.escudo} d="M10.4 8.2H17.2V12.4C17.2 14.6 15.6 16 13.8 16.8C12 16 10.4 14.6 10.4 12.4Z" /></>,
  bandera: <><rect width="24" height="24" className={css.mar} /><path className={css.papel} d="M4.6 3.2H19.4V20.8H4.6Z" /><path className={css.dientes} d="M4.6 3.2H19.4V20.8H4.6Z" /><path className={css.retrato} d="M12 12.4A3 3 0 1 0 12 6.4A3 3 0 0 0 12 12.4ZM6.9 18.4C7.2 15.2 9.2 13.8 12 13.8S16.8 15.2 17.1 18.4Z" /></>,
}
export const Objeto = ({ de }) => <svg className={css.objeto} viewBox="0 0 24 24" aria-hidden="true">{DIBUJOS[de]}</svg>
