-- Las ideas para el país y las firmas que las apoyan. Las lee y las cambia lib/espera/ideas.js.
-- Al irse alguien de la lista se van con él sus ideas y sus firmas. En espera.topes, que vale también «ideas» y «firmas»

create table espera.ideas (
  id text primary key check (id ~ '^[0-9a-f]{12}$'), -- al azar, para que una copia se pueda restaurar sin chocar con las nuevas
  de text not null references espera.personas on delete cascade,
  etapa text check (etapa ~ '^[a-z]{1,20}$'), -- la de la hoja de ruta: su id en lib/comun/etapas.js. Vacía si no es de ninguna
  texto text not null check (char_length(texto) between 1 and 280),
  cuando timestamptz not null default now(),
  unique (de, texto) -- por si se pulsa dos veces
);

create table espera.firmas (
  idea text not null references espera.ideas on delete cascade,
  de text not null references espera.personas on delete cascade,
  cuando timestamptz not null default now(),
  primary key (idea, de)
);
create index on espera.firmas (de);

alter table espera.ideas enable row level security;
alter table espera.firmas enable row level security;
