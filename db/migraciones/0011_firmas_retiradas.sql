-- Quién había firmado una idea que ha retirado el equipo, por si hay que volver a publicarla. Va aparte del registro porque se borra: a las dos semanas, con la copia de cada noche, o antes si esa persona se va de la lista
create table republica.firmas_retiradas (
  registro text not null references republica.registro, -- lo que se apuntó al retirarla
  de text not null references republica.personas on update cascade on delete cascade,
  cuando timestamptz not null,
  primary key (registro, de)
);
create index on republica.firmas_retiradas (de);
alter table republica.firmas_retiradas enable row level security;
