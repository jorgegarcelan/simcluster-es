-- Las postales que se manda la gente: quién a quién, desde dónde y con qué mensaje, que se elige de una lista. Solo las ven quien la manda, quien la recibe y quien tenga su enlace. Cualquiera de las dos personas la puede romper, y si una se va de la lista, se borra
create table republica.postales (
  id text primary key check (id ~ '^[0-9a-f]{24}$'), -- al azar y larga, porque con ella se abre
  de text not null references republica.personas on update cascade on delete cascade,
  para text not null references republica.personas on update cascade on delete cascade,
  provincia text not null check (provincia ~ '^[0-9]{2}$'), -- desde dónde se mandó. No cambia aunque esa persona se mude
  pais text check (pais ~ '^[A-Z]{2}$'), -- si vivía fuera de España y lo había dicho
  mensaje text not null check (mensaje ~ '^[a-z]{1,20}$'), -- los de src/lib/comun/postales.js
  cuando timestamptz not null default now(),
  dia date not null default (now() at time zone 'Europe/Madrid')::date,
  check (de <> para),
  check (pais is null or provincia = '00'),
  unique (de, para, dia) -- una al día a cada persona
);
create index on republica.postales (para, cuando);
alter table republica.postales enable row level security;
