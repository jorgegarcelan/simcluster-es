-- Los concursos: lo que presenta la gente y los votos. Las lee y las cambia lib/espera/concursos.js. Qué concursos hay y cuándo se cierran está en lib/comun/concursos.js
-- Al irse alguien de la lista se van con él su candidatura, los votos que tuviera y el suyo. En espera.topes, que vale también «candidaturas» y «votos»

create table espera.candidaturas (
  id text primary key check (id ~ '^[0-9a-f]{12}$'), -- al azar, como en las ideas
  concurso text not null check (concurso ~ '^[a-z]{1,20}$'),
  de text not null references espera.personas on delete cascade,
  texto text not null check (char_length(texto) between 1 and 80),
  porque text check (char_length(porque) between 1 and 140),
  cuando timestamptz not null default now(),
  unique (concurso, de), -- una por persona
  unique (concurso, id) -- para que un voto no pueda ser de otro concurso
);
create unique index on espera.candidaturas (concurso, lower(texto)); -- nadie presenta lo que ya ha presentado otra persona

-- El voto es secreto: la web solo enseña cuántos lleva cada una
create table espera.votos (
  concurso text not null,
  de text not null references espera.personas on delete cascade,
  candidatura text not null,
  cuando timestamptz not null default now(),
  primary key (concurso, de), -- uno por persona en cada concurso
  foreign key (concurso, candidatura) references espera.candidaturas (concurso, id) on delete cascade
);
create index on espera.votos (concurso, candidatura);
create index on espera.votos (de);

alter table espera.candidaturas enable row level security;
alter table espera.votos enable row level security;
