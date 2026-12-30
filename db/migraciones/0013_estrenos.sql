-- Las provincias que ya se han estrenado: cuándo y quién. Se guarda porque no se puede calcular: de cuándo se mudó cada cual no se apunta nada, y quien la estrenó puede vivir ya en otra
-- estrenada: sin fecha, las que tenían gente antes de que esto se apuntara. No se sabe quién llegó antes, y no se inventa. Si quien la estrenó se va de la lista, se borra su nombre
create table republica.estrenos (
  provincia text primary key check (provincia ~ '^[0-9]{2}$' and provincia <> '00'),
  estrenada timestamptz,
  persona text references republica.personas on update cascade on delete set null,
  check (persona is null or estrenada is not null)
);
create index on republica.estrenos (persona);
alter table republica.estrenos enable row level security;

-- La estrena la primera persona que dice que vive allí y sale en el mapa. Quien se muda o se va de la lista antes de un día no la ha estrenado, como con las embajadas. Si en ella queda una sola persona, pasa a ser suya; si quedan varias, no se sabe cuál llegó antes, y se queda sin nombre. Si no queda nadie, es como si no se hubiera estrenado
-- Dónde vive cada cual es lo que enseña el mapa: la provincia que ha elegido o, si aún no ha elegido, la de su perfil de X, que solo tienen las primeras personas
-- Van de una en una, para que quien llega no se cruce con quien se va. El candado es el de las embajadas: con dos distintos, dos cambios a la vez se podrían quedar esperando el uno al otro
create function republica.mueve_estreno() returns trigger language plpgsql set search_path = '' as $$ declare de text := nullif(coalesce(old.provincia, old.provincia_x), '00'); a text := nullif(coalesce(new.provincia, new.provincia_x), '00'); quien text := coalesce(new.id, old.id); quedan text[]; begin
  if coalesce(de, a) is not null then
    perform pg_advisory_xact_lock(hashtext('republica.embajadas'));
    if de is distinct from a and de is not null then
      select array_agg(id) into quedan from republica.personas where coalesce(provincia, provincia_x) = de and en_mapa and id <> quien;
      if quedan is null then delete from republica.estrenos where provincia = de and persona = quien and estrenada > now() - interval '1 day';
      else update republica.estrenos set persona = case when cardinality(quedan) = 1 then quedan[1] end where provincia = de and persona = quien and estrenada > now() - interval '1 day'; end if;
    end if;
    if a is not null then
      if new.en_mapa then insert into republica.estrenos (provincia, estrenada, persona) values (a, now(), quien) on conflict (provincia) do nothing; end if;
    end if;
  end if;
  return coalesce(new, old);
end $$;
create trigger mueve_estreno after insert or update of provincia, provincia_x, en_mapa on republica.personas for each row execute function republica.mueve_estreno();
create trigger deja_estreno before delete on republica.personas for each row execute function republica.mueve_estreno(); -- antes, porque después ya no se sabe si la había estrenado

-- Las que ya tienen gente. Va detrás del disparador, que no deja entrar a nadie hasta que esto acabe, para que no se escape quien llegue mientras se publica
insert into republica.estrenos (provincia) select distinct coalesce(provincia, provincia_x) from republica.personas where en_mapa and coalesce(provincia, provincia_x) <> '00';
