// Quién puede hacer qué para llevar la web. Lo comprueba el servidor en cada cosa que se pide; la página lo usa para no enseñar lo que no se puede hacer
export const SUPERADMIN = 1 // el número de su DNIA, que no se vuelve a dar. No se quita desde la web
export const ROLES = { moderador: 'Moderador/a', admin: 'Admin', superadmin: 'Superadmin' } // de menos a más

// Desde qué rol se puede cada cosa
const DESDE = {
  entrar: 'moderador', // en /administracion, y ver a las personas, las candidaturas y las ideas
  retirar: 'moderador', // ideas, enmiendas y candidaturas de otras personas
  cambiar: 'admin', // el cargo de otra persona, por otro que salga de sus tuits, y su provincia, sacarla del mapa y cerrarle las sesiones
  escribirCargo: 'superadmin', // uno que no sale de sus tuits
  quitar: 'admin', // a alguien de la lista, y vetar su cuenta o levantar el veto
  quitarSinTope: 'superadmin',
  retirarCerrado: 'superadmin', // una candidatura de un concurso que ya se ha cerrado: cambia quién ha ganado
  concursos: 'superadmin', // cambiar cuándo se cierran, cerrarlos, volver a abrirlos y apuntar qué ha ganado
  encuestas: 'superadmin', // las del barómetro, que son suyas: verlas desde ahí, mirar X y retirar una
  recuperar: 'superadmin', // volver a publicar una idea que ha retirado el equipo
  roles: 'superadmin', // darlos y quitarlos
  registro: 'superadmin', // ver lo que ha hecho el equipo
  estado: 'superadmin', // ver los topes del día, las copias y si responden los servicios de fuera, hacer una copia y parar los cambios en toda la web
}
const altura = rol => Object.keys(ROLES).indexOf(rol)
export const puede = (rol, que) => !!rol && altura(rol) >= altura(DESDE[que])
// Solo se toca lo de quien está por debajo: un admin no toca a otro admin, ni un moderador a otro moderador. otro: su rol, o nada si no tiene
export const manda = (rol, otro) => altura(rol) > altura(otro)
export const QUITAR_AL_DIA = 10 // las personas que puede quitar o vetar cada admin en 24 horas, por si alguien entra con su cuenta
export const DA = ['admin', 'moderador'] // los que se pueden dar

// Lo que se apunta en el registro, por tipos
export const HECHOS = { retiradas: ['retira-idea', 'retira-candidatura', 'retira-encuesta', 'recupera-idea'], personas: ['cambia-cargo', 'cambia-provincia', 'saca-mapa', 'cierra-sesiones', 'quita', 'veta', 'levanta-veto'], concursos: ['cambia-fecha', 'cierra-concurso', 'reabre-concurso', 'apunta-ganador', 'quita-ganador'], roles: ['da-rol', 'quita-rol'], web: ['hace-copia', 'para-cambios', 'reanuda-cambios'] }

// Las secciones de /administracion, por grupos: [grupo, [[lo que va detrás en la dirección, nombre, qué hay que poder para verla]…]]. Sin lo último, la ve todo el equipo
const SECCIONES = [['', [['', 'Inicio']]], ['Gente', [['personas', 'Personas'], ['equipo', 'Equipo']]], ['Participación', [['concursos', 'Concursos'], ['ideas', 'Ideas y enmiendas'], ['citaciones', 'Citaciones'], ['postales', 'Postales'], ['barometro', 'Barómetro', 'encuestas']]], ['La web', [['registro', 'Registro', 'registro'], ['estado', 'Estado', 'estado']]]]
export const secciones = rol => SECCIONES.map(([grupo, l]) => [grupo, l.filter(([, , que]) => puede(rol, que ?? 'entrar'))]).filter(([, l]) => l.length)
