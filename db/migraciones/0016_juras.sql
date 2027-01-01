-- La toma de posesión: con qué fórmula ha jurado el cargo cada persona y cuándo. Se jura una vez, así que va con la persona y se borra con ella. Quién entregó la cartera a quién no se guarda: sale del orden en que han jurado
alter table republica.personas
  add column jura text check (jura ~ '^[a-z]{1,20}$'), -- las de src/lib/comun/jura.js
  add column jurada timestamptz,
  add constraint jura_con_fecha check ((jura is null) = (jurada is null));

-- Cada persona con todo lo suyo en una fila, ahora con su jura
create or replace view republica.gente with (security_invoker = true) as
select p.id, p.arroba, p.numero, p.alta, p.clave, p.sello, p.provincia, p.provincia_x, p.en_mapa, p.buscada, p.cambios,
  (select coalesce(jsonb_agg(jsonb_build_array(c.cargo, c.porque) order by c.orden), '[]') from republica.cargos c where c.persona = p.id) as cargos,
  (select coalesce(jsonb_agg(s.clave order by s.orden), '[]') from republica.sesiones s where s.persona = p.id) as sesiones,
  p.cuenta, p.rol, p.pais, p.pais_desde,
  p.pais is not null and p.en_mapa and not exists (select from republica.personas o where o.pais = p.pais and o.en_mapa and (o.pais_desde, o.numero) < (p.pais_desde, p.numero)) as al_frente,
  (select coalesce(jsonb_agg(jsonb_build_array(e.pais, e.abierta) order by e.abierta, e.pais), '[]') from republica.embajadas e where e.persona = p.id) as abrio,
  p.jura, p.jurada
from republica.personas p;
