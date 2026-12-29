-- Las cuentas que no pueden volver a entrar. Al vetar a alguien se le quita de la lista con todo lo suyo, y aquí queda lo justo para reconocer su cuenta si vuelve: el número que le da X, que no cambia aunque cambie de arroba. Lo mira entra(), en src/lib/servidor/lista.js
create table republica.vetos (
  cuenta text primary key check (cuenta ~ '^[0-9]{1,20}$'),
  numero integer not null unique, -- el DNIA que tenía, que no se vuelve a dar. Es lo que sale en el registro, y con él se levanta el veto
  quien integer not null, -- el DNIA de quien lo puso
  cuando timestamptz not null default now()
);
alter table republica.vetos enable row level security;
