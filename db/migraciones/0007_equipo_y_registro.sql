-- Quién ayuda a llevar la web: admins y moderadores. Va con la persona y no con su arroba, que la puede coger otra: si se va de la lista, se va con ella. Qué puede hacer cada rol está en src/lib/comun/equipo.js
-- El superadmin es el DNIA número 1, y no se apunta aquí. Hace falta tener guardada la cuenta de X, que es lo que dice que quien entra es quien era
alter table republica.personas add column rol text,
  add constraint rol_que_existe check (rol in ('admin', 'moderador')),
  add constraint rol_con_cuenta check (rol is null or cuenta is not null and numero <> 1);

-- Lo que hace el equipo sobre lo de otras personas. Lo escribe apunta(), en src/lib/servidor/registro.js, en la misma transacción que lo hace. De la gente solo lleva el número del DNIA, para que no quede quién era quien se va de la lista
create table republica.registro (
  id text primary key check (id ~ '^[0-9a-f]{12}$'), -- al azar, como en las ideas
  cuando timestamptz not null default now(),
  quien integer not null, -- quien lo hizo
  rol text not null, -- el que tenía entonces
  que text not null check (que ~ '^[a-z-]{1,30}$'),
  sobre integer, -- a quién se lo hizo
  detalle jsonb not null default '{}' -- qué había y qué hay. Nada que diga quién es
);
create index on republica.registro (cuando desc, id desc);

-- No se cambia ni se borra, ni por error
create function republica.no_se_toca() returns trigger language plpgsql set search_path = '' as $$ begin raise exception 'El registro no se cambia ni se borra'; end $$;
create trigger no_se_toca before update or delete on republica.registro for each row execute function republica.no_se_toca();

-- Lo que decía lo que se ha retirado. Va aparte porque es de quien lo escribió: si se va de la lista, se borra
create table republica.registro_textos (
  registro text primary key references republica.registro,
  de text not null references republica.personas on update cascade on delete cascade,
  texto text not null
);
create index on republica.registro_textos (de);

alter table republica.registro enable row level security;
alter table republica.registro_textos enable row level security;

-- Cada persona con todo lo suyo en una fila, ahora con su rol
create or replace view republica.gente with (security_invoker = true) as
select p.id, p.arroba, p.numero, p.alta, p.clave, p.sello, p.provincia, p.provincia_x, p.en_mapa, p.buscada, p.cambios,
  (select coalesce(jsonb_agg(jsonb_build_array(c.cargo, c.porque) order by c.orden), '[]') from republica.cargos c where c.persona = p.id) as cargos,
  (select coalesce(jsonb_agg(s.clave order by s.orden), '[]') from republica.sesiones s where s.persona = p.id) as sesiones,
  p.cuenta, p.rol
from republica.personas p;
