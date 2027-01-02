-- El barómetro del CIX: las encuestas que publica en X quien lleva la web. Mientras está abierta no se guarda cuántos votos lleva cada respuesta, solo el total: lo que no está aquí no se puede enseñar por error
create table republica.encuestas (
  id text primary key check (id ~ '^[0-9]{1,20}$'), -- el del post de X
  pregunta text not null check (char_length(pregunta) between 1 and 300),
  opciones jsonb not null check (jsonb_typeof(opciones) = 'array'), -- [[respuesta, votos]…], y los votos solo si ya está cerrada
  votos integer not null check (votos >= 0), -- en total
  hasta timestamptz not null, -- cuándo se cierra
  cerrada boolean not null default false, -- si X ya ha dado el resultado. Desde entonces no se vuelve a leer
  retirada timestamptz -- cuándo la ha retirado el equipo. La fila se queda, para que la siguiente lectura no la vuelva a traer
);
alter table republica.encuestas enable row level security;

-- Cuándo se ha mirado X la última vez, haya ido bien o no, y cuándo fue bien. Con lo primero se reparte el turno: entre todas las visitas, mira una
alter table republica.estado
  add column encuestas_mirada timestamptz,
  add column encuestas_bien timestamptz;
