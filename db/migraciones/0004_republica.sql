-- El esquema se llamaba «espera» porque la web empezó siendo una lista de espera. Ahora se llama «republica». Los datos, las reglas y el RLS de cada tabla se quedan como estaban
alter schema espera rename to republica;

-- Los nombres de antes siguen valiendo, para leer y para escribir. Los usa la web anterior mientras se publica la nueva, y si se vuelve a ella con «Instant Rollback»
-- Aquí no hay datos: son vistas de las tablas de verdad. Se quitan en otra migración, cuando ya no haga falta volver
create schema espera;
create view espera.estado with (security_invoker = true) as select * from republica.estado;
create view espera.personas with (security_invoker = true) as select * from republica.personas;
create view espera.sesiones with (security_invoker = true) as select * from republica.sesiones;
create view espera.cargos with (security_invoker = true) as select * from republica.cargos;
create view espera.dias with (security_invoker = true) as select * from republica.dias;
create view espera.topes with (security_invoker = true) as select * from republica.topes;
create view espera.gente with (security_invoker = true) as select * from republica.gente;
create view espera.ideas with (security_invoker = true) as select * from republica.ideas;
create view espera.firmas with (security_invoker = true) as select * from republica.firmas;
create view espera.candidaturas with (security_invoker = true) as select * from republica.candidaturas;
create view espera.votos with (security_invoker = true) as select * from republica.votos;
