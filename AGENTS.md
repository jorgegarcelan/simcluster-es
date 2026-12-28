# Instrucciones para agentes

Lee [CONTRIBUTING.md](CONTRIBUTING.md) antes de cambiar nada. Según lo que toques, lee también [lib/espera/README.md](lib/espera/README.md) o [lib/juego/README.md](lib/juego/README.md), y [SECURITY.md](SECURITY.md) si afecta a datos, claves o sesiones.

## Dónde está cada cosa

- Una sola web con Next.js 16 (App Router, JavaScript sin TypeScript). Hay cosas que han cambiado respecto a versiones anteriores: antes de usar una API de Next.js, mira su guía en `node_modules/next/dist/docs/`.
- `app/(espera)`, `componentes/espera` y `lib/espera`: la página de espera, que es lo publicado. Sus rutas son `/`, `/mapa`, `/u/…` y `/api/…`.
- `app/(juego)`, `componentes/juego` y `lib/juego`: el juego, en `/juego`. `proxy.js` lo cierra en producción.
- `lib/comun`: el mapa, los retratos y las provincias. Lo usan las dos.
- `supabase/`: las tablas de la lista de espera y [cómo se administran](supabase/README.md).
- `desarrollo/`: lo que hace que `npm run dev` y las pruebas funcionen sin claves, menos «Entrar con X», que en local es el de verdad. No se publica, y nada de `app`, `componentes` ni `lib` puede importarlo.

## Límites

- No uses `npm run lista`, `npm run base`, `npm run pasada` ni `npm run juego:prepara` sin que te lo pidan: tocan datos reales o gastan dinero.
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
