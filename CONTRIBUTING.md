# Contribuir

Para arrancar la web, mira el [README](README.md#desarrollo). Después:

| Quieres | Mira |
| --- | --- |
| Cambiar el nombre o el chiste de una provincia | `src/lib/comun/provincias.js` |
| Tocar la portada, el mapa, el DNIA o la entrada con X | [La web por dentro](docs/por-dentro.md#qué-tocar) |
| Ayudar con lo que viene | [La hoja de ruta](https://republicadelsimcluster.tech/hoja-de-ruta), que sale de `src/lib/comun/etapas.js` |
| Cambiar las tablas | [La base de datos](docs/base-de-datos.md#cambiar-las-tablas) |
| Entender cómo encaja todo | [Arquitectura](docs/arquitectura.md) |
| Cambiar algo que se ve | [Diseño](DESIGN.md) |

Si el cambio es pequeño, manda la PR directamente. Si añade una función o abre una etapa de la hoja de ruta, cuéntalo antes en [un aviso](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=cambio.yml) para no trabajar en balde.

## Avisos

Cada cosa tiene su sitio:

| Tienes | Dónde va |
| --- | --- |
| Ganas de ayudar, sin saber en qué | [Las cosas por hacer](https://github.com/jorgegarcelan/simcluster-es/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22). Si es tu primera vez, [estas](https://github.com/jorgegarcelan/simcluster-es/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) son las más fáciles |
| Algo que falla o no se entiende | [Un aviso](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=fallo.yml) |
| Un nombre mejor para una provincia | [Un aviso](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=provincia.yml) |
| Un cambio del código que quieres hacer tú | [Un aviso](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=cambio.yml), antes de programarlo |
| Una idea para el país o para la web | [Las ideas](https://republicadelsimcluster.tech/ideas), que las firma la gente |
| Un fallo de seguridad o de privacidad | [En privado](SECURITY.md#avisar-de-un-fallo) |
| Ganas de salir de la lista | [Tu perfil](SECURITY.md#quitarte-de-la-lista) |

- Mira antes si ya hay uno igual. Si lo hay, comenta ahí.
- Las ideas se hablan y se firman en la web. Cuando se decide hacer una, se abre un aviso con su enlace y pasa a las cosas por hacer.
- Si quieres encargarte de uno, dilo en un comentario y espera a que se te asigne, para que no lo hagan dos personas.
- La PR que lo resuelve lleva `Closes #número` en la descripción, y el aviso se cierra al fusionarla. Con un nombre de provincia, quien lo propuso entra entonces en [Fundadores](https://republicadelsimcluster.tech/fundadores).
- Lo que no se va a hacer se cierra como «not planned», con el motivo.

## Cómo mandar un cambio

1. Haz un fork y crea una rama desde `main`.
2. Haz el cambio, una sola cosa por PR.
3. Pasa `npm run check`, que son las pruebas y la compilación. Si arreglas un fallo o añades un comportamiento, añade su prueba.
4. Si se ve en pantalla, míralo en móvil y en ordenador, y haz [capturas](#capturas).
5. Abre la PR y rellena la plantilla: qué cambia, las capturas y cómo lo has comprobado.

Nadie sube nada directamente a `main`: GitHub no deja, tampoco a quien mantiene el proyecto. Las PR las fusiona @jorgegarcelan, cuando:

1. Los checks están en verde y la rama está al día con `main`. `check` pasa las pruebas y compila; `capturas` mira que las haya si cambia algo que se ve.
2. Todos los comentarios están resueltos: arreglados o contestados con un motivo.
3. @jorgegarcelan la ha aprobado. Si después subes más cambios, hace falta otra aprobación.

Cada PR entra en `main` como un solo commit con su título, y la web se publica sola en ese momento.

Los títulos van en español y dicen qué hace el cambio: «Añade…», «Arregla…», «Quita…».

## Capturas

Si tu cambio se ve en la web, la PR lleva capturas del **antes** y el **después**, en **móvil** (375 px) y en **ordenador** (1440 px). También si solo cambias un texto o un color.

1. Arranca la web con `npm run dev`. La gente que sale es inventada: no pongas arrobas ni fotos de personas reales.
2. Para el antes, abre `main` en otra carpeta y en otro puerto:

   ```bash
   git worktree add ../simcluster-antes main
   ```
   ```bash
   cd ../simcluster-antes && npm ci && npx next dev -p 4180
   ```
3. Captura la misma pantalla y el mismo estado en las dos. Si has cambiado un error, un menú abierto o una lista vacía, captura eso.
4. Arrástralas a la tabla de la descripción. No las subas al repositorio.

Si la pantalla es nueva, basta con el después. Si cambias una animación, arrastra un vídeo corto a la descripción: los vídeos tampoco se suben al repositorio. Si has tocado un componente y no se nota, borra la tabla y escribe «Sin cambios visibles: » y el motivo.

## Código

- Next.js y React, en JavaScript. Sin dependencias nuevas, salvo que no haya otra forma razonable.
- No subas claves, contraseñas ni datos privados o de las cuentas del proyecto, tampoco en una captura o en un commit que luego borres: el historial es público. Si se te escapa una, cámbiala y avisa.
- Las claves solo se usan en el servidor: en las rutas (`route.js`) y en `src/lib/servidor`. Nada de lo que llega del navegador se da por bueno.
- `'use client'` solo donde haga falta: si un componente no guarda estado ni escucha al navegador, que se quede en el servidor.
- Los estilos van en CSS Modules, al lado de su componente, con las variables de `src/componentes/diseno/variables.css`. No pongas a mano un color, una letra, un tamaño de letra ni un hueco: `npm test` lo mira.
- Una función que cueste dinero necesita un tope por conexión y una prueba de ese tope.
- Si algo falla, se dice. No se inventa un cargo ni se enseña una lista vacía como si no hubiera nadie.
- Los comentarios explican por qué, no qué hace la línea.
- El mapa, los retratos y los nombres de las provincias y de las embajadas están en `src/lib/comun/`. Los usan la portada, el mapa, el DNIA y los sellos de Fundadores: si los cambias, míralos todos.

## Diseño

Papeles oficiales sobre una mesa clara, con la cabecera oscura: documentos, papeletas, sellos y firmas. Las variables, las piezas ya hechas y el tono de los textos están en [DESIGN.md](DESIGN.md), con un ejemplo de página nueva para copiar. Si te falta algo, se añade ahí primero.

## Bromas y personas

Aquí sale gente de verdad, con su arroba y su foto. Las bromas van de costumbres de tecnología y se hacen con cariño.

- Quedan fuera la salud, el cuerpo, la edad, la ideología, la religión, la sexualidad, la familia, el dinero y los malos momentos.
- No supongas el género de nadie: «Director/a General».
- En el código, las pruebas, las capturas y las propuestas, usa gente inventada (`ana`, `demo_lola`). No subas arrobas, tuits ni fotos de otras personas.
- Quien pide salir, sale.

## Si usas un agente

[AGENTS.md](AGENTS.md) tiene las instrucciones para Claude Code, Codex y compañía. Di en la PR qué ha hecho el agente y revisa el cambio antes de mandarlo: lo firmas tú.
