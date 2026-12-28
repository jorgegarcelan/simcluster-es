# La base de datos

La lista de espera, las ideas y los concursos están en Postgres, en un proyecto de Supabase en Fráncfort, al lado de donde corre la web. Las tablas están explicadas en [`db/migraciones/`](../db/migraciones).

Para colaborar no hace falta nada de esto: `npm run dev` y `npm test` llevan su propio Postgres en memoria, con estas mismas tablas.

- Solo la lee el servidor, con `DATABASE_URL`. El navegador nunca habla con Supabase, y no se usa Supabase Auth: se entra con X, como siempre.
- Las tablas van en el esquema `espera`, que la API de Supabase no enseña. Por si alguien lo expone sin querer, tienen RLS sin ninguna política: con las claves públicas no se ve ni se cambia nada.
- Las fotos y las copias de seguridad siguen en Vercel Blob, en el almacén privado.
- Que no se repitan la arroba, el número ni el cargo lo garantiza la base, aunque dos personas pidan lo mismo a la vez.

**Las órdenes de esta página tocan la lista real.** Son para quien la administra. Están explicadas al principio de [`scripts/base.mjs`](../scripts/base.mjs).

## Cambiar las tablas

Cada cambio es una migración: un fichero de SQL en `db/migraciones/`, numerado y sin huecos, como `0002_ideas.sql`.

1. Añade el siguiente número. Los que ya están en `main` no se tocan, y la CI falla si cambia alguno. Para corregir algo se añade otro.
2. `npm test` los aplica todos en orden sobre una base vacía.
3. Al fusionar la PR, Vercel compila la web, pone en la base las que falten y publica. Si una falla, no se queda a medias ninguna, no se publica y la web sigue como estaba. Las vistas previas de las PR no tocan ninguna base.

Durante un momento, la web anterior funciona con las tablas nuevas, y «Instant Rollback» vuelve a la web anterior sin deshacer las tablas. Por eso una migración añade cosas, y lo que ya no se usa se quita en otra PR posterior.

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

Las hace la web. Cada noche, a las 4:00 UTC, Vercel llama a [`/api/copia`](../app/api/copia/route.js), que guarda la lista entera en `copias/lista-AAAA-MM-DD.json`, en el almacén privado de Blob. Está en otra empresa que la base, así que un fallo de una no se lleva las dos cosas.

- Se borran a los 14 días, para que quien se quita de la lista desaparezca también de ellas.
- No llevan los topes del día, que son lo único que sale de la IP.
- Si la lista está vacía, no se guarda, para no tapar una copia buena. Si falla, sale en los registros de Vercel. No avisa por correo.

Para restaurar una:

```bash
npm run base                                                # las que hay
npm run base -- mira copias/lista-2027-01-31.json           # qué cambiaría. No cambia nada
npm run base -- cierra
npm run base -- restaura copias/lista-2027-01-31.json
npm run base -- abre
```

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

La conexión va cifrada y, antes de mandar la contraseña, se comprueba que quien contesta es Supabase: su certificado y el nombre del servidor. Los certificados raíz están en [`lib/espera/certificado.js`](../lib/espera/certificado.js). Son públicos, y son los dos que lleva la herramienta de Supabase.

No hay que descargar nada. Si quieres contrastarlo, en el panel, en «Database → Settings → SSL Configuration», descarga el de tu proyecto y mira su huella:

```bash
openssl x509 -noout -fingerprint -sha256 -in prod-ca-2021.crt
```

Tiene que empezar por `80:70:25:AD` o por `5F:9B:77:95`. Si es otra, hay que añadir ese certificado al fichero antes de seguir.

En ese mismo sitio puedes encender «Enforce SSL on incoming connections», para que la base no admita conexiones sin cifrar de nadie. La web ya cifra siempre.

## Pasar la lista de Blob a las tablas

**Hecho el 28 de diciembre de 2026.** Se deja por si hay que volver atrás y repetirlo.

La base nace cerrada: se puede mirar, pero nadie puede apuntarse ni cambiar nada hasta que se abre.

**Antes, con la web de siempre funcionando:**

```bash
npm run migraciones -- aplica  # crea las tablas
npm run base -- mira           # dice si hay algo en Blob que no vaya a entrar. Como las tablas están vacías, falta todo el mundo
npm run base -- pasa           # ensayo: copia la lista y comprueba, persona a persona, que ha quedado igual
```

Se puede repetir las veces que haga falta. El fichero de Blob no se toca. Repite `pasa` justo antes del cambio, para que a las tablas les falte la menos gente posible.

**El cambio:**

1. Fusiona la PR y espera a que Vercel la publique. Desde ese momento la web lee las tablas.
2. Espera dos minutos, para que acaben las visitas que se quedaron en la versión anterior y aún escriben en Blob.
3. Copia lo que haya entrado desde el ensayo, comprueba y abre:

   ```bash
   npm run base -- pasa
   ```
   ```bash
   npm run base -- mira
   ```
   ```bash
   npm run base -- abre
   ```
4. Entra en la web con tu cuenta. Tienen que estar tu número, tu cargo y tu provincia, sin volver a pasar por X.
5. Haz la primera copia con `npm run base -- guarda`. Al día siguiente mira con `npm run base` que está la de la noche.

**Qué pasa con quien llegue justo entonces**, que son unos minutos:

- Quien se apunta antes de que se publique está en Blob, y entra en la última copia.
- Quien intenta apuntarse o cambiar algo mientras está cerrada ve que no se ha podido y que pruebe otra vez. No se gasta nada en X ni en OpenAI.
- Quien ya estaba y solo mira sigue dentro. Si se apuntó después del ensayo, a las tablas les falta hasta la última copia: no se le cierra la sesión, pero no sale en el mapa y su enlace no funciona hasta entonces.

## Volver atrás

Con «Instant Rollback», en Vercel, se vuelve a una publicación que ya haya estado en producción. Hay que elegir la última de antes del cambio: con «Choose another deployment» salen todas. Aun así, cuanto menos se publique hasta dar el cambio por bueno, mejor, porque lo que haya entrado después también se quita.

**Si aún no has abierto la lista:** en Vercel, «Instant Rollback» a la última publicación de antes del cambio. Blob está como estaba y no se pierde nada.

**Si ya la has abierto**, hay gente que solo está en las tablas. Primero se lleva a Blob:

```bash
npm run base -- cierra
```
```bash
npm run base -- vuelve
```

`vuelve` deja `lista.json` como están las tablas, y guarda antes en `copias/` lo que hubiera. Si ya se había borrado, lo hace de nuevo. Después, «Instant Rollback». Mientras tanto la web sigue cerrada, así que no se pierde nada.

Dos cosas del «Instant Rollback»: con la versión anterior no hay copia de cada noche, y lo que llegue a `main` no se publica solo hasta que se deshaga, aunque sus migraciones sí se aplican. Se deshace eligiendo otra publicación con «Promote».

Para volver a intentarlo, se empieza otra vez por `pasa`.

## Borrar la lista antigua

`lista.json` se queda en Blob como el día del cambio, también con quien se haya quitado después. Cuando se dé por buena la base, se borra:

```bash
npm run base -- mira     # en qué se diferencian. Falta quien se ha quitado y sobra quien ha entrado después
npm run base -- borra    # no se puede deshacer
```

Solo se borra con la lista abierta, con gente en las tablas y con una copia de las tablas de hace menos de dos días, y si nadie se quedó en Blob sin pasar a las tablas. Con la lista cerrada no, porque la web podría haber vuelto a la versión que la usa. Si hiciera falta volver atrás después, `vuelve` la hace otra vez con lo que haya en las tablas, y al terminar hay que borrarla de nuevo.
