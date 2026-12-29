-- El país de quien vive fuera de España, si lo quiere decir. Su provincia sigue siendo 00. Qué países hay está en src/lib/comun/embajadas.js
alter table republica.personas
  add column pais text check (pais ~ '^[A-Z]{2}$'), -- el código ISO del país, en mayúsculas
  add column pais_desde timestamptz, -- desde cuándo está en esa embajada. Al frente está quien lleva más tiempo
  add constraint pais_de_fuera check (pais is null or provincia = '00' and pais_desde is not null);

-- Quien vuelve a España, o ya no quiere decir el país, no lo deja guardado, y quien cambia de país empieza a contar otra vez. Lo hace la base para que valga también con una versión de la web que no sepa de países
create function republica.pon_embajada() returns trigger language plpgsql set search_path = '' as $$ begin
  if new.provincia is distinct from '00' then new.pais := null; end if;
  if new.pais is null then new.pais_desde := null;
  elsif new.pais_desde is null or tg_op = 'UPDATE' and new.pais is distinct from old.pais then new.pais_desde := now(); end if;
  return new;
end $$;
create trigger pon_embajada before insert or update of provincia, pais on republica.personas for each row execute function republica.pon_embajada();
create index on republica.personas (pais, pais_desde, numero) where pais is not null;

-- Las embajadas que se han abierto. Esto se guarda porque no se puede calcular: quien la abrió puede haberse mudado. numero: en qué orden se abrieron, que va en la placa y no cambia. Si quien la abrió se va de la lista, se borra su nombre, y la embajada se queda
create table republica.embajadas (
  pais text primary key check (pais ~ '^[A-Z]{2}$'),
  numero int not null unique check (numero > 0),
  abierta timestamptz not null,
  persona text references republica.personas on update cascade on delete set null
);
-- Quién ha estado al frente de cada una y desde cuándo. Quien se va de la lista desaparece de aquí
create table republica.embajadores (
  pais text not null references republica.embajadas on delete cascade,
  desde timestamptz not null,
  persona text not null references republica.personas on update cascade on delete cascade,
  primary key (pais, desde)
);
alter table republica.embajadas enable row level security;
alter table republica.embajadores enable row level security;
create index on republica.embajadas (persona);
create index on republica.embajadores (persona);

-- Apunta quién está ahora al frente, si ha cambiado. menos: quien se está yendo de la lista. Lo que no llega a un día no cuenta: ni quien ha pasado por ahí, ni que alguien se quite del mapa un rato
create function republica.pon_al_frente(cual text, menos text default '') returns void language plpgsql set search_path = '' as $$ declare ahora record; antes record; begin
  select id, pais_desde into ahora from republica.personas where pais = cual and en_mapa and id <> menos order by pais_desde, numero limit 1;
  delete from republica.embajadores where pais = cual and desde > now() - interval '1 day' and persona is distinct from ahora.id;
  select persona, desde into antes from republica.embajadores where pais = cual order by desde desc limit 1;
  if ahora.id is not null and (antes.persona is distinct from ahora.id or ahora.pais_desde > antes.desde) then
    insert into republica.embajadores (pais, desde, persona) values (cual, now(), ahora.id);
  end if;
end $$;

-- La abre la primera persona que dice que vive allí y sale en el mapa. Quien se muda o se va de la lista antes de un día no la ha abierto: se habrá equivocado de país, o los estará recorriendo para llevarse los sellos. Entonces pasa a quien llegó después y, si no hay nadie, es como si no se hubiera abierto y su número queda libre
-- El número es el que va detrás del último que ya lleva un día. Si entre los de hoy ha quedado uno libre, es ese: así dos personas que se turnen no lo pueden hacer subir sin parar
-- Van de una en una, con el candado, para que dos que se abren a la vez no se lleven el mismo número
create function republica.mueve_embajada() returns trigger language plpgsql set search_path = '' as $$ declare de text := old.pais; a text := new.pais; quien text := coalesce(new.id, old.id); otra text; begin
  if coalesce(de, a) is not null then
    perform pg_advisory_xact_lock(hashtext('republica.embajadas'));
    if de is distinct from a and de is not null then
      select id into otra from republica.personas where pais = de and en_mapa and id <> quien order by pais_desde, numero limit 1;
      if otra is null then delete from republica.embajadas where pais = de and persona = quien and abierta > now() - interval '1 day';
      else update republica.embajadas set persona = otra where pais = de and persona = quien and abierta > now() - interval '1 day'; end if;
      perform republica.pon_al_frente(de, quien);
    end if;
    if a is not null then
      if new.en_mapa then
        insert into republica.embajadas (pais, numero, abierta, persona)
          select a, min(n), now(), quien from generate_series(1, (select coalesce(max(numero), 0) + 1 from republica.embajadas)) n
          where n > (select coalesce(max(numero), 0) from republica.embajadas where abierta <= now() - interval '1 day') and not exists (select from republica.embajadas where numero = n)
        on conflict (pais) do nothing;
      end if;
      perform republica.pon_al_frente(a);
    end if;
  end if;
  return coalesce(new, old);
end $$;
create trigger mueve_embajada after insert or update of provincia, pais, en_mapa on republica.personas for each row execute function republica.mueve_embajada();
create trigger deja_embajada before delete on republica.personas for each row execute function republica.mueve_embajada(); -- antes, porque después ya no se sabe si la había abierto

-- Cada persona con todo lo suyo en una fila, ahora con su país. al_frente: si es quien lleva más tiempo en su embajada, de quienes salen en el mapa. No se guarda, así que quien se muda, se quita del mapa o se va de la lista le deja el sitio a quien llegó después. abrio: las embajadas que ha abierto, aunque ya no viva allí
create or replace view republica.gente with (security_invoker = true) as
select p.id, p.arroba, p.numero, p.alta, p.clave, p.sello, p.provincia, p.provincia_x, p.en_mapa, p.buscada, p.cambios,
  (select coalesce(jsonb_agg(jsonb_build_array(c.cargo, c.porque) order by c.orden), '[]') from republica.cargos c where c.persona = p.id) as cargos,
  (select coalesce(jsonb_agg(s.clave order by s.orden), '[]') from republica.sesiones s where s.persona = p.id) as sesiones,
  p.cuenta, p.rol, p.pais, p.pais_desde,
  p.pais is not null and p.en_mapa and not exists (select from republica.personas o where o.pais = p.pais and o.en_mapa and (o.pais_desde, o.numero) < (p.pais_desde, p.numero)) as al_frente,
  (select coalesce(jsonb_agg(jsonb_build_array(e.pais, e.abierta) order by e.abierta, e.pais), '[]') from republica.embajadas e where e.persona = p.id) as abrio
from republica.personas p;
