# La base de datos

La lista, las ideas y los concursos están en Postgres, en un proyecto de Supabase en Fráncfort, al lado de donde corre la web. Las tablas están explicadas en [`db/migraciones/`](../db/migraciones).

Para colaborar no hace falta nada de esto: `npm run dev` y `npm test` llevan su propio Postgres en memoria, con estas mismas tablas.

- Solo la lee el servidor, con `DATABASE_URL`. El navegador nunca habla con Supabase, y no se usa Supabase Auth: se entra con X, como siempre.
- Las tablas van en el esquema `republica`, que la API de Supabase no enseña. Por si alguien lo expone sin querer, tienen RLS sin ninguna política: con las claves públicas no se ve ni se cambia nada.
- El esquema `espera` es el nombre de antes. Solo tiene vistas de esas mismas tablas, por si hay que volver a una versión anterior de la web. No lo uses: se quitará en otra migración.
- Las fotos, las imágenes de los concursos y las copias de seguridad están en Vercel Blob, en el almacén privado. En las tablas solo va el nombre de cada imagen.
- Lo apuntado en `registro` no se puede cambiar ni borrar: lo impide la base.
- El país solo lo tiene quien vive fuera de España: si alguien vuelve, lo borra la base, con el disparador `pon_embajada` de `personas`. Así vale también con una versión de la web que no sepa de países.
- Quién abre cada embajada, su número y quién ha estado al frente los apunta también la base, con `mueve_embajada`, al cambiar de país, salir o no en el mapa e irse de la lista. Van de una en una, para que dos a la vez no se lleven el mismo número.
- Quién estrena cada provincia lo apunta igual, en `estrenos`, con `mueve_estreno`. Las que ya tenían gente cuando se empezó a apuntar están sin fecha ni nombre.
- De la jura del cargo se guardan, en `personas`, el `id` de la fórmula y cuándo, los dos o ninguno.
- De las citaciones solo se guarda cuántas, en `citaciones`: una fila por día y motivo, sin ninguna arroba.
- De cada postal se guarda, en `postales`, quién la manda, a quién, desde qué provincia o país, qué mensaje de los de la lista lleva y cuándo. Una al día a cada persona lo garantiza la base. Al irse una de las dos de la lista, se borra.
- De las encuestas del barómetro se guardan, en `encuestas`, el número del post, la pregunta, las respuestas, cuántos votos lleva y cuándo se cierra. Cuántos ha tenido cada respuesta, solo con la encuesta ya cerrada. En `estado` va cuándo se miró X por última vez y cuándo fue bien.
- Que no se repitan la arroba, el número ni el cargo lo garantiza la base, aunque dos personas pidan lo mismo a la vez.

**Las órdenes de esta página tocan la lista real.** Son para quien la administra. Están explicadas al principio de [`scripts/base.mjs`](../scripts/base.mjs).

## Cambiar las tablas

Cada cambio es una migración: un fichero de SQL en `db/migraciones/`, numerado y sin huecos, como `0002_ideas.sql`.

1. Añade el siguiente número. Los que ya están en `main` no se tocan, y la CI falla si cambia alguno. Para corregir algo se añade otro.
2. `npm test` los aplica todos en orden sobre una base vacía.
3. Al fusionar la PR, Vercel compila la web, pone en la base las que falten y publica. Si una falla, no se queda a medias ninguna, no se publica y la web sigue como estaba. Las vistas previas de las PR no tocan ninguna base.

Durante un momento, la web anterior funciona con las tablas nuevas, y «Instant Rollback» vuelve a la web anterior sin deshacer las tablas. Por eso una migración añade cosas, y lo que ya no se usa se quita en otra PR posterior. Lo que tenga que seguir valiendo al volver atrás, como los vetos, lo hace cumplir la base y no solo la web.

Cuáles están puestas, y desde cuándo, se apunta en la propia base, en `control.migraciones`. Para verlo:

```bash
npm run migraciones              # cómo está cada una. No cambia nada
npm run migraciones -- aplica    # pone las que falten, sin esperar a publicar
```

De cada una se guarda una huella del fichero. Si alguien lo cambia después de aplicarlo, o se salta un número, se avisa y no se aplica nada. Lo hace [`db/migra.mjs`](../db/migra.mjs).

Las pruebas usan un Postgres en memoria con una sola conexión. Si cambias algo de lo que pasa cuando dos personas escriben a la vez, pásalas también contra uno de verdad:

```bash
PRUEBA_BASE=postgres://postgres:clave@localhost:5432/postgres npm test
```

## Copias de seguridad

Las hace la web. Cada noche, a las 4:00 UTC, Vercel llama a [`/api/copia`](../src/app/api/copia/route.js), que guarda la lista entera en `copias/lista-AAAA-MM-DD.json`, en el almacén privado de Blob. Está en otra empresa que la base, así que un fallo de una no se lleva las dos cosas.

- El superadmin puede hacer otra desde `/administracion/estado`. Se guarda aparte, en `copias/a-mano-….json`, para no tapar la de esa noche, y se restaura igual.
- Se borran a los 14 días, para que quien se quita de la lista desaparezca también de ellas.
- No llevan los topes del día, que son lo único que sale de la IP.
- De las imágenes de los concursos llevan el nombre, no la imagen. Si se restaura una candidatura que ya se había retirado, sale sin ellas.
- Llevan los roles y el registro. Restaurar una copia deja los roles como estaban ese día, así que mira después si alguien ha vuelto a tener uno que se le había quitado. Del registro no se borra nada: se le suma lo que falte.
- Llevan la fecha y el ganador de los concursos que se hayan cambiado desde `/administracion`. Restaurar una los deja como estaban ese día. Una copia de antes de que se pudiera, que no los trae, no los toca.
- Llevan el país de quien vive fuera y desde cuándo, y de cada embajada, su número, quién la abrió y quién ha estado al frente. Una copia de antes de que se preguntara no los trae: al restaurarla, quien vive fuera se queda en Localhost y puede volver a decirlo, y las embajadas se quedan como estaban.
- Llevan la jura de cada cual. Una copia de antes de que se jurase no la trae: al restaurarla, a la gente le vuelve a faltar jurar.
- Llevan quién estrenó cada provincia y cuándo. Con una copia de antes de que se apuntara, los estrenos se quedan como estaban, y si vuelve gente a una provincia que no estaba estrenada, se apunta sin fecha ni nombre.
- No llevan quién había firmado las ideas que ha retirado el equipo, que se guarda 14 días en `firmas_retiradas`. Al restaurar una copia se pierde, y esas ideas ya solo se pueden volver a publicar sin firmas.
- Llevan las postales. Una copia de antes de que las hubiera no las trae: al restaurarla se quedan las que hay entre quienes siguen en la lista.
- Llevan las encuestas del barómetro. Al restaurar una copia solo se suman las que falten: las que hay se quedan como están, también las retiradas.
- No llevan cuántas citaciones se han hecho. Restaurar una copia no toca esa cuenta.
- Llevan las cuentas vetadas. Al restaurar no se levanta ningún veto: se quedan los que hay, se suman los de la copia que no se hayan levantado después, y quien tiene la cuenta vetada no vuelve.
- Si la lista está vacía, no se guarda, para no tapar una copia buena. Si falla, sale en los registros de Vercel, y `/administracion/estado` dice que falta la de esa noche. No avisa por correo.

Para restaurar una:

```bash
npm run base                                                # las que hay
npm run base -- mira copias/lista-2027-01-31.json           # qué cambiaría. No cambia nada
npm run base -- cierra
npm run base -- restaura copias/lista-2027-01-31.json
npm run base -- abre
npm run lista -- quita arroba                               # a cada persona que se hubiera quitado después de esa copia
```

La copia devuelve también a quien dejó la lista después de hacerla, menos a quien se haya vetado. En lo que dice `mira`, son las líneas que empiezan por «Falta»: apúntalas antes de restaurar y vuelve a quitarlos en cuanto abras. Con la lista cerrada no se puede.

`cierra` y `abre` hacen lo mismo que parar y reanudar los cambios desde `/administracion/estado`, pero no quedan en el registro.

Antes guarda cómo está todo, por si hay que deshacerlo. Si algo no queda igual que en la copia, no cambia nada. Los números que se hayan dado después no se vuelven a dar.

Si se pierde el proyecto de Supabase, se crea otro, se cambia `DATABASE_URL` en los dos sitios, se publica otra vez, que crea las tablas, y se hacen `restaura` y `abre`.

## Prepararla

1. Crea un proyecto en [supabase.com](https://supabase.com/dashboard):
   - En «Region», elige «Central EU (Frankfurt)». La que viene puesta, «Europe», puede acabar en otro sitio, y la región no se cambia después.
   - Quita «Enable Data API», que la web no usa.
   - Usa una contraseña solo con letras y números: los símbolos hay que codificarlos dentro de la dirección. Guárdala, porque el panel no la vuelve a enseñar.
2. En «Connect», copia la dirección de **Transaction pooler**, la del puerto **6543**, y pon la contraseña en su sitio. Es la que recomienda Supabase para funciones como las de Vercel. La directa y la del puerto 5432 no valen aquí.
3. En Vercel, en los ajustes del proyecto, añade dos variables **solo para Production** y guardadas como secretas:
   - `DATABASE_URL`: la dirección del paso 2.
   - `CRON_SECRET`: una clave larga al azar, para la copia de cada noche. Puedes sacarla con `openssl rand -hex 32`.
4. En tu ordenador, pon `DATABASE_URL` en `.env.lista`, junto a `BLOB_READ_WRITE_TOKEN`.
5. Si se te ha pasado apagar la API al crear el proyecto, está en «Integrations → Data API».

Las variables de Vercel solo valen para lo que se publique después de ponerlas.

## El certificado

La conexión va cifrada y, antes de mandar la contraseña, se comprueba que quien contesta es Supabase: su certificado y el nombre del servidor. Los certificados raíz están en [`src/lib/servidor/certificado.js`](../src/lib/servidor/certificado.js). Son públicos, y son los dos que lleva la herramienta de Supabase.

No hay que descargar nada. Si quieres contrastarlo, en el panel, en «Database → Settings → SSL Configuration», descarga el de tu proyecto y mira su huella:

```bash
openssl x509 -noout -fingerprint -sha256 -in prod-ca-2021.crt
```

Tiene que empezar por `80:70:25:AD` o por `5F:9B:77:95`. Si es otra, hay que añadir ese certificado al fichero antes de seguir.

En ese mismo sitio puedes encender «Enforce SSL on incoming connections», para que la base no admita conexiones sin cifrar de nadie. La web ya cifra siempre.
