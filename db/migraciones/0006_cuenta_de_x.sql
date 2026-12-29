-- El número que da X a cada cuenta, que no cambia aunque se cambie de arroba. Sin él, quien se quedara con la arroba que ha dejado otra persona entraría en lo suyo. Lo mira entra(), en src/lib/servidor/lista.js
-- Está vacío en quien no ha entrado con X y, hasta que vuelva a entrar, en quien entró antes de que se guardara
alter table republica.personas add column cuenta text unique check (cuenta ~ '^[0-9]{1,20}$');

-- El id sale de la arroba. Al cambiarla, lo que cuelga de esa persona se va detrás. Con los cargos no se puede, porque ahí es una columna calculada: los mueve muda(), en lista.js
alter table republica.sesiones drop constraint sesiones_persona_fkey, add constraint sesiones_persona_fkey foreign key (persona) references republica.personas on update cascade on delete cascade;
alter table republica.ideas drop constraint ideas_de_fkey, add constraint ideas_de_fkey foreign key (de) references republica.personas on update cascade on delete cascade;
alter table republica.firmas drop constraint firmas_de_fkey, add constraint firmas_de_fkey foreign key (de) references republica.personas on update cascade on delete cascade;
alter table republica.candidaturas drop constraint candidaturas_de_fkey, add constraint candidaturas_de_fkey foreign key (de) references republica.personas on update cascade on delete cascade;
alter table republica.votos drop constraint votos_de_fkey, add constraint votos_de_fkey foreign key (de) references republica.personas on update cascade on delete cascade;

-- Cada persona con todo lo suyo en una fila, ahora con su cuenta. Va al final porque a una vista solo se le pueden añadir columnas detrás
create or replace view republica.gente with (security_invoker = true) as
select p.id, p.arroba, p.numero, p.alta, p.clave, p.sello, p.provincia, p.provincia_x, p.en_mapa, p.buscada, p.cambios,
  (select coalesce(jsonb_agg(jsonb_build_array(c.cargo, c.porque) order by c.orden), '[]') from republica.cargos c where c.persona = p.id) as cargos,
  (select coalesce(jsonb_agg(s.clave order by s.orden), '[]') from republica.sesiones s where s.persona = p.id) as sesiones,
  p.cuenta
from republica.personas p;
