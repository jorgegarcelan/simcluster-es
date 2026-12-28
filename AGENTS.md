# Instrucciones para agentes

Esta es la web de la República del Simcluster, un país ficticio que hace la gente de tech e IA de España en X. La usa gente de verdad, con su arroba y su foto, y se publica sola al fusionar en `main`.

## Antes de tocar nada

- Lee [CONTRIBUTING.md](CONTRIBUTING.md) y, de lo demás, solo lo que toque:

  | Si vas a cambiar | Lee |
  | --- | --- |
  | Cualquier parte de la web | [lib/espera/README.md](lib/espera/README.md), que dice cómo funciona y qué fichero tocar |
  | Algo que se ve | [docs/diseno.md](docs/diseno.md) |
  | Las tablas | [docs/base-de-datos.md](docs/base-de-datos.md#cambiar-las-tablas) |
  | Datos, claves o sesiones | [SECURITY.md](SECURITY.md) |

- Next.js 16 no es el que conoces. Antes de usar una de sus API, mira su guía en `node_modules/next/dist/docs/`.
- Haz lo que se ha pedido y nada más. Si por el camino ves otra cosa mal, dila y no la arregles.
- Elige el cambio más pequeño que funcione: reutiliza lo que hay, sin dependencias nuevas y sin capas para un solo uso. No recortes por ahí la validación, la seguridad, la accesibilidad ni los avisos de error.
- Si hay cambios que no son tuyos, no los toques.

## Dónde está cada cosa

- `app/(espera)` y `app/api`: las páginas y las rutas. Son `/`, `/mapa`, `/concursos`, `/ideas`, `/hoja-de-ruta`, `/que-es`, `/u/…` y `/api/…`.
- `componentes/espera`: lo que se ve, con su CSS Module al lado.
- `lib/espera`: las reglas y los datos. Solo la usa el servidor, menos lo que importan los componentes.
- `lib/comun`: el mapa, los retratos, las provincias, los concursos y las etapas. Lo que en `etapas.js` está por decidir no lo des por decidido ni lo programes sin que te lo pidan.
- `db/`: las tablas y su control. Una migración que ya está en `main` no se toca: se añade la siguiente.
- `desarrollo/`: la gente inventada y lo que sustituye a los servicios de fuera en local y en las pruebas. No se publica, y nada de `app`, `componentes` ni `lib` puede importarlo.

## Límites

- No uses `npm run lista`, `npm run base`, `npm run migraciones` ni `npm run pasada` sin que te lo pidan: tocan datos reales o gastan dinero.
- No arranques `npm start` con claves de verdad: a diferencia de `npm run dev`, usa la lista real.
- No leas, enseñes ni subas `.env`, `.env.lista` ni `.data/`.
- No metas personas reales en código, pruebas, capturas ni textos de la PR. Usa gente inventada, como `ana` o `demo_lola`.
- No ejecutes `vercel deploy`. No abras una PR, no fusiones y no publiques sin que te lo pidan.

## Comprobar un cambio

- `npm run check` pasa las pruebas y compila, como en cada PR. No necesita claves ni red. Mientras trabajas basta con `npm test`, que tarda unos segundos. Si solo cambias documentación, comprueba los enlaces.
- Si cambia un comportamiento, cambia o añade su prueba. No relajes una prueba, un tope ni una comprobación para que pase tu cambio.
- Si se ve, míralo con `npm run dev` a 375 y a 1440 px de ancho, con todos sus estados: sin entrar, dentro, vacío y con error.
- Quita lo que hayas puesto solo para probar, como rutas, fechas cambiadas o mensajes en la consola, y dilo.

## Capturas

Si la PR cambia algo que se ve, lleva capturas del antes y el después, en móvil y en ordenador. [Cómo se hacen](CONTRIBUTING.md#capturas). El check `capturas` falla si no hay ninguna.

- Hazlas tú, con la herramienta de navegador que tengas, y míralas antes de darlas por buenas.
- No las subas al repositorio: van en la descripción de la PR. Si no puedes adjuntarlas, di dónde las has dejado para que las arrastre quien te lo ha pedido.
- No escribas «Sin cambios visibles» para saltarte el check si algo ha cambiado.

## Ramas, commits y PR

- Trabaja en una rama desde `main`, con un nombre corto que diga qué hace: `mapa-en-el-movil`.
- Una sola cosa por PR. El título va en español y dice qué hace el cambio: «Añade…», «Arregla…», «Quita…». Es el commit que queda en `main`.
- Rellena la [plantilla](.github/pull_request_template.md) entera y ponla al día si cambia lo que hace la PR. En «Ayuda de un agente», di qué has hecho tú.
- Espera a los checks y a la aprobación. No te los saltes.

## Estilo

- Código, comentarios, commits y PR en español. Los nombres de funciones y variables, también.
- Sigue el estilo del fichero que toques y no reformatees lo que no cambias.
- Los comentarios explican por qué, no qué hace la línea.

## Al acabar

Cuenta qué ha cambiado, cómo lo has comprobado y qué falta. No digas que algo funciona si no lo has ejecutado o no lo has visto.
