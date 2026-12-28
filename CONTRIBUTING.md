# Contribuir

Para arrancar la web, mira el [README](README.md#desarrollo). Después:

| Quieres | Mira |
| --- | --- |
| Cambiar el nombre o el chiste de una provincia | `lib/comun/provincias.js` |
| Tocar la portada, el mapa, el DNIA o la entrada con X | [La web por dentro](lib/espera/README.md#qué-tocar) |
| Ayudar con lo que viene | [La hoja de ruta](https://republicadelsimcluster.tech/hoja-de-ruta), que sale de `lib/comun/etapas.js` |
| Cambiar las tablas | [La base de datos](docs/base-de-datos.md#cambiar-las-tablas) |
| Entender cómo encaja todo | [Arquitectura](docs/arquitectura.md) |
| Saber qué colores, letras y tono usar | [Diseño](docs/diseno.md) |

Si el cambio es pequeño, manda la PR directamente. Si añade una función o abre una etapa de la hoja de ruta, cuéntalo antes en [un aviso](https://github.com/jorgegarcelan/simcluster-es/issues/new) para no trabajar en balde.

## Cómo mandar un cambio

1. Haz un fork y crea una rama desde `main`.
2. Haz el cambio, una sola cosa por PR.
3. Pasa `npm run check`, que son las pruebas y la compilación. Si arreglas un fallo o añades un comportamiento, añade su prueba.
4. Si se ve en pantalla, míralo en un móvil (375 px) y en un ordenador, y pon capturas del antes y el después.
5. Abre la PR y cuenta qué cambia y cómo lo has comprobado.

Nadie sube nada directamente a `main`. Una PR se fusiona cuando:

1. El check `check` está en verde y la rama está al día con `main`.
2. Todos los comentarios están resueltos: arreglados o contestados con un motivo.
3. @jorgegarcelan la ha aprobado. Si después subes más cambios, hace falta otra aprobación.

Cada PR entra en `main` como un solo commit con su título, y la web se publica sola en ese momento.

Los títulos van en español y dicen qué hace el cambio: «Añade…», «Arregla…», «Quita…».

## Código

- Next.js y React, en JavaScript. Sin dependencias nuevas, salvo que no haya otra forma razonable.
- Las claves solo se usan en el servidor: en las rutas (`route.js`) y en lo que importan de `lib/`. Nada de lo que llega del navegador se da por bueno.
- `'use client'` solo donde haga falta: si un componente no guarda estado ni escucha al navegador, que se quede en el servidor.
- Los estilos van en CSS Modules, al lado de su componente.
- Una función que cueste dinero necesita un tope por conexión y una prueba de ese tope.
- Si algo falla, se dice. No se inventa un cargo ni se enseña una lista vacía como si no hubiera nadie.
- Los comentarios explican por qué, no qué hace la línea.
- El mapa, los retratos y los nombres de las provincias están en `lib/comun/`. Los usan la portada, el mapa y el DNIA: si los cambias, mira los tres.

## Diseño

Bandera, mapa, sellos y papeles oficiales, con colores planos y esquinas rectas. El amarillo es solo para lo que se pulsa y lo que es tuyo. Los colores, las letras y el tono de los textos están en la [guía de diseño](docs/diseno.md).

## Bromas y personas

Aquí sale gente de verdad, con su arroba y su foto. Las bromas van de costumbres de tecnología y se hacen con cariño.

- Quedan fuera la salud, el cuerpo, la edad, la ideología, la religión, la sexualidad, la familia, el dinero y los malos momentos.
- No supongas el género de nadie: «Director/a General».
- En el código, las pruebas, las capturas y las propuestas, usa gente inventada (`ana`, `demo_lola`). No subas arrobas, tuits ni fotos de otras personas.
- Quien pide salir, sale.

## Si usas un agente

[AGENTS.md](AGENTS.md) tiene las instrucciones para Claude Code, Codex y compañía. Di en la PR qué ha hecho el agente y revisa el cambio antes de mandarlo: lo firmas tú.
