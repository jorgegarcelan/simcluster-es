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

-- Las embajadas que se han abierto alguna vez, cuándo y quién las abrió. Esto sí se guarda, porque no se pierde al mudarse. Si esa persona se va de la lista, se borra su nombre, y la embajada se queda
create table republica.embajadas (
  pais text primary key check (pais ~ '^[A-Z]{2}$'),
  abierta timestamptz not null,
  persona text references republica.personas on update cascade on delete set null
);
alter table republica.embajadas enable row level security;
create index on republica.embajadas (persona);

-- La abre la primera persona que dice que vive allí y sale en el mapa. Quien se muda antes de un día no la ha abierto: se habrá equivocado de país, o los estará recorriendo para llevarse los sellos. Entonces pasa a quien llegó después, si hay alguien
create function republica.abre_embajada() returns trigger language plpgsql set search_path = '' as $$ begin
  if tg_op = 'UPDATE' and old.pais is not null and new.pais is distinct from old.pais then
    delete from republica.embajadas where pais = old.pais and persona = new.id and abierta > now() - interval '1 day';
    if found then insert into republica.embajadas (pais, abierta, persona)
      select pais, now(), id from republica.personas where pais = old.pais and en_mapa order by pais_desde, numero limit 1; end if;
  end if;
  if new.pais is not null and new.en_mapa then insert into republica.embajadas (pais, abierta, persona) values (new.pais, now(), new.id) on conflict do nothing; end if;
  return null;
end $$;
create trigger abre_embajada after insert or update of provincia, pais, en_mapa on republica.personas for each row execute function republica.abre_embajada();

-- Cada persona con todo lo suyo en una fila, ahora con su país. al_frente: si es quien lleva más tiempo en su embajada, de quienes salen en el mapa. No se guarda, así que quien se muda, se quita del mapa o se va de la lista le deja el sitio a quien llegó después. abrio: las embajadas que ha abierto, aunque ya no viva allí
create or replace view republica.gente with (security_invoker = true) as
select p.id, p.arroba, p.numero, p.alta, p.clave, p.sello, p.provincia, p.provincia_x, p.en_mapa, p.buscada, p.cambios,
  (select coalesce(jsonb_agg(jsonb_build_array(c.cargo, c.porque) order by c.orden), '[]') from republica.cargos c where c.persona = p.id) as cargos,
  (select coalesce(jsonb_agg(s.clave order by s.orden), '[]') from republica.sesiones s where s.persona = p.id) as sesiones,
  p.cuenta, p.rol, p.pais, p.pais_desde,
  p.pais is not null and p.en_mapa and not exists (select from republica.personas o where o.pais = p.pais and o.en_mapa and (o.pais_desde, o.numero) < (p.pais_desde, p.numero)) as al_frente,
  (select coalesce(jsonb_agg(jsonb_build_array(e.pais, e.abierta) order by e.abierta, e.pais), '[]') from republica.embajadas e where e.persona = p.id) as abrio
from republica.personas p;
