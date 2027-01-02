# Arquitectura

Una web de Next.js 16, con App Router y en JavaScript.

| Pieza | Dónde está |
| --- | --- |
| Las páginas: `/`, `/panel`, `/mapa`, `/provincias`, `/gente`, `/boletin`, `/constitucion`, `/concursos`, `/fundadores`, `/ideas`, `/barometro`, `/hoja-de-ruta`, `/que-es`, `/marca`, `/embajadas`, `/jura`, `/perfil`, `/administracion` y el enlace de cada persona, `/u/…` | `src/app` |
| Lo que piden esas páginas y la entrada con X: `/api/…` | `src/app/api` |
| Lo que se ve, con una carpeta por página | `src/componentes` |
| Los colores, las letras y las piezas comunes | `src/componentes/diseno`. [Cómo se usan](../DESIGN.md) |
| Las reglas y los datos | `src/lib/servidor`. [Cómo funcionan](por-dentro.md) |
| Lo que usan el servidor y el navegador: el mapa, los retratos, el DNIA, el dinero, las provincias, las etapas, los concursos y los artículos de la Constitución | `src/lib/comun` |
| Las tablas | [`db/migraciones`](base-de-datos.md) |
| Las pruebas | `test` |

## Del botón al mapa

```mermaid
flowchart LR
  Boton["Entrar con X<br>/api/x"] --> X["Permiso en X"]
  X --> Vuelta["Sesión, foto y número<br>/api/x/vuelve"]
  Vuelta --> Provincia["Provincia<br>/api/lista"]
  Provincia --> Cargo["Cargo<br>/api/lista"]
  Cargo --> Dnia["DNIA<br>/u/…"]
  Cargo --> Mapa["Mapa<br>/mapa"]
```

1. **`/api/x`** manda a X a dar el permiso. Quien ya tiene la sesión abierta no sale de la web.
2. **`/api/x/vuelve`** le pregunta a X qué cuenta es, le da número a quien llega por primera vez, guarda la foto y abre la sesión en ese navegador. Quien salió de una idea o de un concurso vuelve ahí, y puede poner la provincia después. Quien salió de la toma de posesión, `/jura`, vuelve a ella y la acaba.
3. **`/api/lista`** guarda la provincia. Después busca los tuits de esa persona, saca de ellos tres propuestas y se queda con la primera que no tenga nadie. También guarda con qué fórmula se jura el cargo.
4. **`/u/…`** es el enlace para compartir el DNIA y enseña el pasaporte de esa persona. **`/mapa`** enseña a la gente en su provincia, **`/provincias`**, cada una por separado, **`/gente`**, a toda la que hay, y **`/embajadas`**, a la que vive fuera de España.

Quien ha entrado con X puede además presentarse y votar en `/concursos`, que habla con `/api/concursos`, y proponer ideas y enmiendas a la Constitución y firmar las de otras personas en `/ideas`, que habla con `/api/ideas`. Las imágenes de una candidatura se ven en `/api/disenos/…`. La hoja de ruta enseña la más firmada de cada etapa.

El panel del país, `/panel`, no guarda nada: hace las cuentas en el navegador con lo que contestan `/api/panel`, `/api/concursos`, `/api/ideas` y `/api/fundadores`, que ya es público.

El Boletín Oficial, `/boletin`, tampoco guarda sus números: los rehace el servidor cada vez con la gente del mapa, sus juras, las embajadas, las ideas y las candidaturas.

El barómetro del CIX, `/barometro`, lo pinta el servidor con las encuestas que tiene guardadas. Las lee de la API de X, como mucho una vez cada cuarto de hora entre todas las visitas, y el navegador no le pregunta a ninguna ruta. [Cómo](por-dentro.md#cómo-funciona).

La Constitución tampoco guarda nada: los huecos se rellenan con lo que contesta `/api/concursos`, las enmiendas son las de `/api/ideas` y las firmas son la gente de `/api/mapa` que ha entrado con X. El perfil tampoco: los visados salen de la lista, de `/api/concursos` y de `/api/ideas`, igual que los avisos de la barra y las notificaciones, que se comparan con lo que ese navegador vio la última vez. Ni los fundadores: `/api/fundadores` se los pregunta a la API pública de GitHub y a los concursos cerrados, y Vercel guarda la respuesta una hora.

`/administracion` es para [quien lleva la web](por-dentro.md#el-equipo) y habla con `/api/administracion/…`. A quien no tiene un rol, la página y sus rutas le contestan 404.

## Dónde se guarda

- **La lista, las ideas y los concursos**, en Postgres, en Supabase. `lista.js`, `ideas.js`, `concursos.js`, `barometro.js`, `equipo.js`, `personas.js`, `registro.js`, `inicio.js` y `estado.js`, en `src/lib/servidor`, son las únicas puertas: las rutas no leen ni escriben por su cuenta. Quien cambia algo tiene que traer la clave de su sesión, y se comprueba ahí.
- **Las fotos, las imágenes de los concursos y la copia de cada noche**, en un almacén privado de Vercel Blob.
- **Las visitas**, en Vercel Web Analytics, sin cookies ni arrobas. Solo se cuentan las de la web publicada.

El navegador nunca habla con la base de datos ni con el almacén.

## En local y en las pruebas

`npm run dev` y `npm test` funcionan sin claves porque `desarrollo/` ocupa el lugar de los servicios de fuera y pone gente inventada. Con ellos no se puede tocar la lista real.

- La base de datos es un Postgres en memoria, con las mismas tablas que la de verdad.
- En local lo carga `src/instrumentation.js`, y `next.config.mjs` cambia la base de datos y el almacén. En las pruebas lo hace `desarrollo/gancho.mjs`.
- De `src/`, solo `instrumentation.js` carga `desarrollo/`, y Vercel no lo recibe.

«Entrar con X» es la excepción: en local es el de verdad y necesita [sus claves](por-dentro.md).

## Publicación

Al fusionar una PR en `main`, Vercel compila la raíz del repositorio y publica. No se usa `vercel deploy`.

- `vercel.json` dice en qué región corre y a qué hora se hace la copia. `.vercelignore`, lo que no se sube.
- Las claves están en los ajustes del proyecto de Vercel. [`.env.example`](../.env.example) explica para qué es cada una.
- Las migraciones que falten se aplican [al publicar](base-de-datos.md#cambiar-las-tablas), después de compilar y antes de que se vea la web nueva.
- Cada rama tiene su vista previa, sin claves: se puede mirar, pero no entrar. Las de un fork esperan a que alguien del proyecto las autorice.
