-- Lo que se cambia de un concurso desde /administracion: cuándo se cierra y qué ha ganado. Lo demás está en src/lib/comun/concursos.js, con la fecha que vale mientras aquí no haya otra
create table republica.concursos (
  id text primary key check (id ~ '^[a-z]{1,20}$'), -- el del código
  hasta timestamptz not null,
  gano text check (char_length(gano) between 1 and 80) -- el nombre de la candidatura, tal cual. Solo eso, para que quede aunque quien la presentó se vaya de la lista
);
alter table republica.concursos enable row level security;
