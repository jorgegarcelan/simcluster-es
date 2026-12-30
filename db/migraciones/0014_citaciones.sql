-- Cuántas citaciones se hacen cada día y cuánta gente entra con X desde una, por motivo, para que el equipo sepa si sirven. Solo se suma: no se guarda a quién se cita, quién cita ni quién ha entrado así
create table republica.citaciones (
  dia date not null, -- en hora de España
  motivo text not null check (motivo ~ '^[a-z]{1,20}$'), -- los de src/lib/comun/citaciones.js
  citas int not null default 0 check (citas >= 0), -- veces que se ha pulsado «Citar en X». Si después se publica, no se sabe
  entran int not null default 0 check (entran >= 0), -- quienes no habían entrado nunca y lo han hecho con el botón del papel
  primary key (dia, motivo)
);
alter table republica.citaciones enable row level security;
