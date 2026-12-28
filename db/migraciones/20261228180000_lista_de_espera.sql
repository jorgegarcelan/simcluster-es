-- La lista de espera. La lee y la cambia lib/espera/lista.js, siempre desde el servidor.
--
-- Va en un esquema aparte, que la API de Supabase no enseña. Por si alguien lo expone sin querer, todas las tablas
-- llevan RLS sin ninguna política: con las claves públicas del proyecto no se ve ni se cambia nada.

create schema espera;

-- Una sola fila. ultimo: el último número de DNIA dado; no se reutilizan. abierta: si se admiten cambios.
-- Nace cerrada: se abre cuando la copia de la lista anterior ha salido bien, y se cierra para restaurar o dar marcha atrás
create table espera.estado (
  unica boolean primary key default true check (unica),
  ultimo integer not null default 0 check (ultimo >= 0),
  abierta boolean not null default false
);
insert into espera.estado default values;

create table espera.personas (
  id text generated always as (lower(arroba)) stored primary key, -- la arroba no se repite, se escriba como se escriba
  arroba text not null check (arroba ~ '^[A-Za-z0-9_]{1,15}$'),
  numero integer not null unique check (numero > 0),
  alta timestamptz, -- falta en quien se apuntó el primer día
  clave text not null check (clave ~ '^[0-9a-f]{32}$'), -- resumen de la clave con la que se apuntó. De él sale el código de su enlace, así que no se puede cambiar
  sello text check (sello ~ '^(x|[0-9]+)$'), -- cómo demostró que la cuenta es suya: 'x' si entró con X, o el número del tuit con el que selló el DNIA, que es como se hacía antes
  provincia text check (provincia ~ '^[0-9]{2}$'), -- la que ha elegido, por su código
  provincia_x text check (provincia_x ~ '^[0-9]{2}$'), -- la de su perfil de X, hasta que elija
  en_mapa boolean not null default true,
  buscada boolean not null default false, -- si ya se han buscado sus tuits, que se hace una vez
  cambios integer not null default 0 check (cambios >= 0) -- cuántas veces ha pegado otro tuit para cambiar de cargo
);

-- Los navegadores donde ha entrado, del más antiguo al más nuevo. Solo se guarda un resumen de la clave
create table espera.sesiones (
  persona text not null references espera.personas on delete cascade,
  clave text not null check (clave ~ '^[0-9a-f]{32}$'),
  orden integer not null,
  primary key (persona, clave)
);

-- El cargo de cada persona, que es el primero por orden, y sus otras propuestas. Los preparados se sacaron antes de que esa persona se apuntara y la esperan
create schema if not exists extensions; -- en Supabase ya está
create extension if not exists btree_gist with schema extensions;
create table espera.cargos (
  de text not null check (de ~ '^[a-z0-9_]{1,15}$'), -- de quién es: su arroba en minúsculas
  preparado boolean not null default false,
  orden integer not null,
  cargo text not null,
  porque text not null,
  asunto text not null, -- de qué se encarga, sin el puesto. Lo calcula asunto(), en lib/espera/cargo.js
  persona text generated always as (case when not preparado then de end) stored references espera.personas on delete cascade,
  primary key (de, preparado, orden),
  constraint cargo_unico exclude using gist (asunto with =, de with <>) -- dos personas no pueden encargarse de lo mismo, aunque el puesto sea distinto
);
create index on espera.cargos (persona);

-- Los topes de cada día. De la conexión se guarda un resumen de la IP con la sal de ese día, y al día siguiente se borran los dos
create table espera.dias (
  dia date primary key,
  sal text not null
);
create table espera.topes (
  dia date not null references espera.dias on delete cascade,
  que text not null, -- altas, busca, cargos o entradas
  conexion text not null, -- '*' es la cuenta de todo el mundo
  veces integer not null,
  primary key (dia, que, conexion)
);

-- Cada persona con todo lo suyo en una fila
create view espera.gente with (security_invoker = true) as
select p.*,
  (select coalesce(jsonb_agg(jsonb_build_array(c.cargo, c.porque) order by c.orden), '[]') from espera.cargos c where c.persona = p.id) as cargos,
  (select coalesce(jsonb_agg(s.clave order by s.orden), '[]') from espera.sesiones s where s.persona = p.id) as sesiones
from espera.personas p;

alter table espera.estado enable row level security;
alter table espera.personas enable row level security;
alter table espera.sesiones enable row level security;
alter table espera.cargos enable row level security;
alter table espera.dias enable row level security;
alter table espera.topes enable row level security;
