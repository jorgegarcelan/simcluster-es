-- Los diseños que se presentan a un concurso. Las imágenes están en el almacén, y aquí va el nombre de cada una, en el orden en que se enseñan. Las lee y las cambia src/lib/servidor/concursos.js
alter table republica.candidaturas add column imagenes jsonb not null default '[]'
  check (case when jsonb_typeof(imagenes) = 'array' then jsonb_array_length(imagenes) <= 12 else false end);

-- Una enmienda a la Constitución es una idea que dice de qué artículo va: su id en src/lib/comun/constitucion.js, o «nuevo» si añade uno. Vacío en las demás ideas
alter table republica.ideas add column articulo text check (articulo ~ '^[a-z]{1,20}$');
