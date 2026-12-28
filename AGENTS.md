# Instrucciones para agentes

Lee [CONTRIBUTING.md](CONTRIBUTING.md) antes de cambiar nada. Lee también [lib/espera/README.md](lib/espera/README.md), que dice qué fichero tocar, y [SECURITY.md](SECURITY.md) si afecta a datos, claves o sesiones.

## Dónde está cada cosa

- Una sola web con Next.js 16 (App Router, JavaScript sin TypeScript). Hay cosas que han cambiado respecto a versiones anteriores: antes de usar una API de Next.js, mira su guía en `node_modules/next/dist/docs/`.
- `app/(espera)`, `app/api`, `componentes/espera` y `lib/espera`: la web publicada. Sus rutas son `/`, `/mapa`, `/concursos`, `/ideas`, `/hoja-de-ruta`, `/que-es`, `/u/…` y `/api/…`.
- `lib/comun`: el mapa, los retratos, las provincias, las etapas y los concursos.
- `db/`: las tablas y su control. Una migración que ya está en `main` no se toca: se añade [la siguiente](docs/base-de-datos.md#cambiar-las-tablas).
- `lib/comun/etapas.js`: las etapas de la hoja de ruta. Lo que ahí está por decidir no lo des por decidido ni lo programes sin que te lo pidan.
- `desarrollo/`: lo que hace que `npm run dev` y las pruebas funcionen sin claves, menos «Entrar con X», que en local es el de verdad. No se publica, y nada de `app`, `componentes` ni `lib` puede importarlo.

## Límites

- No uses `npm run lista`, `npm run base`, `npm run migraciones` ni `npm run pasada` sin que te lo pidan: tocan datos reales o gastan dinero.
- No arranques `npm start` con claves de verdad: a diferencia de `npm run dev`, usa la lista real.
- No ejecutes `vercel deploy`. Se publica al fusionar en `main`.
- No leas, enseñes ni subas `.env`, `.env.lista` ni `.data/`.
- No metas personas reales en código, pruebas, capturas ni textos de la PR.
- No abras PR, no fusiones y no publiques sin que te lo pidan.

## Comprobar un cambio

- `npm test` tarda unos segundos y no necesita claves ni red. Si cambia un comportamiento, cambia o añade su prueba. No relajes una prueba para que pase.
- `npm run build` tiene que terminar bien.
- Para lo que se ve: `npm run dev`, a 375 y 1440 px de ancho.
- Di qué has comprobado y qué no.

## Estilo

- Código, comentarios, commits y PR en español. Los nombres de funciones y variables, también.
- Sigue el estilo del fichero que toques y no reformatees lo que no cambias.
- No añadas dependencias sin preguntar.
