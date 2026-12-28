// Las etapas de la hoja de ruta, en orden. De aquí salen su página y el desplegable de las ideas. La tabla y la insignia del README se cambian a mano, y una prueba mira que digan lo mismo
export const AHORA = 1

// que: lo que pasa en ella. decidir: lo que está por hablar
export const ETAPAS = [
  { n: 1, titulo: 'Proceso constituyente', que: 'La gente entra con X, dice en qué provincia vive y recibe un cargo sacado de sus tuits. Mientras tanto se recogen ideas para lo que viene.' },
  { n: 2, titulo: '¿Este país u otro?', que: 'Se decide si seguimos con la República del Simcluster o fundamos un país ficticio nuevo.', decidir: ['Cómo se vota y quién puede votar.', 'Qué pasa con la bandera, el mapa y los DNIA si gana un país nuevo.'] },
  { n: 3, titulo: 'Autonomías', que: 'Las provincias se agrupan, si es que hace falta. Es la etapa menos segura.', decidir: ['Si las hay y, si las hay, cuáles.', 'Cuánta gente necesita una para constituirse.', 'Qué elige cada una: el nombre, la bandera, la capital.'] },
  { n: 4, titulo: 'Elecciones y Gobierno', que: 'Primero se eligen diputados. Después, presidencia y ministerios.', decidir: ['Cuántos diputados hay y cómo se reparten por el mapa.', 'Cómo se presenta alguien.', 'Quién elige la presidencia y los ministerios.', 'Qué puede cambiar el Gobierno en la web.'] },
  { n: 5, titulo: 'Concursos', que: 'Lo que necesita el país lo diseña su gente: los billetes, las televisiones públicas, los diarios en papel y los periódicos digitales.', decidir: ['Cuál va primero.', 'Quién vota y qué se lleva quien gana.', 'Qué más se saca a concurso.'] },
  { n: 6, titulo: 'Empresas públicas y bolsa', que: 'Las empresas públicas las lleva gente del país, y un índice de bolsa dice cómo van.', decidir: ['Qué empresas hay.', 'Quién las lleva y durante cuánto tiempo.', 'Qué hace subir o bajar el índice.'] },
  { n: 7, titulo: 'Población simulada', que: 'Llegan vecinos inventados, y a cada uno le afecta lo que se decide. No hay recursos que administrar.', decidir: ['Cuántos son y dónde viven.', 'Cómo se cuenta lo que les pasa.'] },
]
export const OTRA = 'La web u otra cosa' // las ideas que no son de ninguna
