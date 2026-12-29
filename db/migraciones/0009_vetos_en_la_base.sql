-- También se puede vetar a quien no tiene guardado el número de su cuenta de X. Mientras no se sepa, el veto va con su arroba. A la primera cuenta que intente entrar con ella, entra(), en src/lib/servidor/lista.js, le pasa el veto, que desde entonces ya va con el número
alter table republica.vetos drop constraint vetos_pkey, drop constraint vetos_numero_key, add primary key (numero);
alter table republica.vetos alter column cuenta drop not null, add unique (cuenta),
  add column arroba text unique check (arroba ~ '^[a-z0-9_]{1,15}$'), -- en minúsculas, como el id de las personas
  add check ((cuenta is null) <> (arroba is null));

-- La base tampoco deja pasar a una cuenta vetada. Así los vetos valen aunque se vuelva a una versión de la web que no los mira
create function republica.sin_veto() returns trigger language plpgsql set search_path = '' as $$ begin
  if exists (select 1 from republica.vetos where cuenta = new.cuenta or arroba = lower(new.arroba)) then raise exception 'Esa cuenta está vetada'; end if;
  return new;
end $$;
create trigger sin_veto before insert or update of cuenta on republica.personas for each row when (new.cuenta is not null) execute function republica.sin_veto();
