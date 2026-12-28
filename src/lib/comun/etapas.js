// Las etapas de la hoja de ruta, en orden. De aquí salen su página y el desplegable de las ideas. La tabla del README se cambia a mano, y una prueba mira que diga lo mismo
// id: con lo que se guardan las ideas de cada una, así que no se cambia aunque cambie el orden. ahora: las que están abiertas. que: lo que pasa en ella. decidir: lo que está por hablar
export const ETAPAS = [
  { id: 'constituyente', ahora: true, titulo: 'Proceso constituyente', que: 'La gente entra con X, dice en qué provincia vive y recibe un cargo sacado de sus tuits. Mientras tanto se recogen ideas para lo que viene.' },
  { id: 'concursos', ahora: true, titulo: 'Concursos', que: 'Lo que le falta al país lo propone y lo vota su gente. Se empieza por la moneda: cómo se llama y cómo es.' },
  { id: 'poblacion', titulo: 'Población simulada', que: 'Llegan vecinos inventados a las provincias y opinan de lo que sale de los concursos y de las ideas. Cuando haya elecciones, quien se presente tendrá a quién convencer.', decidir: ['Cuántos son y dónde viven.', 'Cómo se cuenta lo que opinan.', 'Si solo opinan o también votan.'] },
  { id: 'elecciones', titulo: 'Elecciones y Gobierno', que: 'Primero se eligen diputados. Después, presidencia y ministerios.', decidir: ['Cuántos diputados hay y cómo se reparten por el mapa.', 'Cómo se presenta alguien.', 'Quién elige la presidencia y los ministerios.', 'Qué puede cambiar el Gobierno en la web.'] },
  { id: 'empresas', titulo: 'Empresas públicas y bolsa', que: 'Las empresas públicas las lleva gente del país, y un índice de bolsa dice cómo van.', decidir: ['Qué empresas hay.', 'Quién las lleva y durante cuánto tiempo.', 'Qué hace subir o bajar el índice.'] },
].map((e, i) => ({ ...e, n: i + 1 }))
export const OTRA = 'La web u otra cosa' // las ideas que no son de ninguna
