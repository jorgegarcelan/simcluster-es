import css from './icono.module.css'

// Los iconos de línea de las herramientas, /administracion, /panel, /provincias, /gente y /boletin, y de la barra. Todos en una caja de 24 y con el mismo trazo. Van siempre con su texto al lado, que es el que lee un lector de pantalla
const TRAZOS = {
  // Los del menú de /administracion, uno por sección, con el nombre que lleva en la dirección
  '': 'M4 11.5L12 4.5L20 11.5M6 10V19.5H18V10M10 19.5V14.5H14V19.5',
  personas: 'M3 5.5H21V18.5H3ZM6 15.5C6.3 14 7.2 13.3 8.5 13.3S10.7 14 11 15.5M8.5 10.8A1.4 1.4 0 1 0 8.5 8A1.4 1.4 0 0 0 8.5 10.8ZM14.5 10H18M14.5 14H18', // un DNIA
  equipo: 'M12 3.5L19 6V11.5C19 15.8 16.3 19 12 20.5C7.7 19 5 15.8 5 11.5V6ZM9 11.8L11.2 14L15 10',
  concursos: 'M8 4.5H16V10A4 4 0 0 1 8 10ZM8 6.5H4.5C4.5 9.3 5.8 10.8 8.2 11M16 6.5H19.5C19.5 9.3 18.2 10.8 15.8 11M12 14V19.5M8.5 19.5H15.5',
  ideas: 'M9.5 17V15.8C9.5 14.8 8.8 14.1 8.1 13.4A5.5 5.5 0 1 1 15.9 13.4C15.2 14.1 14.5 14.8 14.5 15.8V17ZM10 20.5H14',
  citaciones: 'M3.5 6H20.5V18.5H3.5ZM3.5 7L12 13.5L20.5 7', // un sobre
  registro: 'M6 3.5H18V20.5H6ZM9.5 8H14.5M9.5 12H14.5M9.5 16H12.5',
  estado: 'M3 12H7L10 5.5L14 18.5L17 12H21',
  busca: 'M10 16.5A6.5 6.5 0 1 0 10 3.5A6.5 6.5 0 0 0 10 16.5ZM15 15L21 21',
  vuelve: 'M20 12H4.5M10.5 6L4.5 12L10.5 18',
  mas: 'M4 6.5H20M4 12H20M4 17.5H20', // lo que no cabe abajo en el móvil
  hecho: 'M4.5 12.5L10 18L19.5 7',
  aviso: 'M12 4L21 19.5H3ZM12 10V14M12 16.8V16.9',
  // Los de /panel, uno por indicador y por tarjeta
  gente: 'M9 11.5A3.5 3.5 0 1 0 9 4.5A3.5 3.5 0 0 0 9 11.5ZM2.5 19.5C2.8 16 5.2 14.5 9 14.5S15.2 16 15.5 19.5M16 4.8A3.5 3.5 0 0 1 16 11.2M18 14.9C20 15.6 21.3 17 21.5 19.5',
  paro: 'M3.5 8H20.5V19.5H3.5ZM9 8V5H15V8M3.5 13H20.5M12 11.5V14.5',
  voto: 'M3.5 12.5H20.5V20H3.5ZM8 12.5V3.5H16V12.5M10 7.8L11.5 9.3L14.2 6.4',
  sumergida: 'M12 3L15.8 10.5H8.2ZM2.5 14C4.1 12.6 5.7 12.6 7.3 14S10.4 15.4 12 14S15.2 12.6 16.8 14S19.9 15.4 21.5 14M7 17.8L12 21.5L17 17.8',
  sitio: 'M12 21C8 16.5 5.5 13.3 5.5 10A6.5 6.5 0 0 1 18.5 10C18.5 13.3 16 16.5 12 21ZM12 12.2A2.2 2.2 0 1 0 12 7.8A2.2 2.2 0 0 0 12 12.2Z',
  centro: 'M12 20.5A8.5 8.5 0 1 0 12 3.5A8.5 8.5 0 0 0 12 20.5ZM12 15.5A3.5 3.5 0 1 0 12 8.5A3.5 3.5 0 0 0 12 15.5Z',
  sube: 'M3.5 17L9.5 11L13 14.5L20 7.5M14.5 7.5H20V13',
  avion: 'M21 3.5L3 10.5L9.5 13.8L13.2 20.5ZM21 3.5L9.5 13.8',
  dia: 'M4 6H20V20H4ZM4 10.5H20M8.5 3.5V7.5M15.5 3.5V7.5',
  codigo: 'M8.5 7L3.5 12L8.5 17M15.5 7L20.5 12L15.5 17M13.5 5L10.5 19',
  gobierno: 'M3.5 9L12 4L20.5 9ZM5.5 9V17M10 9V17M14 9V17M18.5 9V17M3.5 20H20.5M4.5 17H19.5',
  mapa: 'M3.5 6.5L9 4.5L15 6.5L20.5 4.5V17.5L15 19.5L9 17.5L3.5 19.5ZM9 4.5V17.5M15 6.5V19.5',
  boletin: 'M4 5H17V19.5H6A2 2 0 0 1 4 17.5ZM17 9H20V17.5A2 2 0 0 1 18 19.5H15M7.5 9H13.5M7.5 12.5H13.5M7.5 16H11',
  moneda: 'M12 20.5A8.5 8.5 0 1 0 12 3.5A8.5 8.5 0 0 0 12 20.5ZM10.2 8.5L8 12L10.2 15.5M13.8 8.5L16 12L13.8 15.5',
  firma: 'M4 20.5H20M5.5 16.5L6.5 12.5L16 3.5L19.5 7L10 16Z',
  sello: 'M7 20.5H17M8 17H16V14.5H13.5C13.5 11.5 15 10.5 15 7.5A3 3 0 0 0 9 7.5C9 10.5 10.5 11.5 10.5 14.5H8Z',
  movil: 'M7 3H17V21H7ZM10.5 18H13.5',
  bandera: 'M5.5 21V3.5M5.5 4.5H18.5L15.5 8.8L18.5 13H5.5',
  va: 'M4.5 12H19.5M13.5 6L19.5 12L13.5 18',
  fuera: 'M14 4.5H19.5V10M19.5 4.5L11 13M17 14V19.5H4.5V7H10',
}
export const Icono = ({ de }) => <svg className={css.icono} viewBox="0 0 24 24" aria-hidden="true"><path d={TRAZOS[de]} /></svg>
