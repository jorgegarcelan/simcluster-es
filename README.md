# República del Simcluster

[![DNIA de la República del Simcluster. Coming soon 2027](public/og.png)](https://republicadelsimcluster.tech)

El país ficticio de la gente de tech e IA de España en X. Entras con X, una IA te saca un cargo de tus tuits y sales en [el mapa](https://republicadelsimcluster.tech/mapa) con tu DNIA. En 2027 se votará quién lleva cada ministerio.

Es una broma. No tiene que ver con el Gobierno de España y el DNIA no sirve para identificarse. La idea sale del [DNI open source de @alvarombt](https://x.com/alvarombt/status/2135344853630259272).

## Arrancarlo

Hace falta [Node 24](https://nodejs.org).

```bash
git clone https://github.com/jorgegarcelan/simcluster-es.git
cd simcluster-es
npm ci
npm run dev
```

La página de espera sale en [localhost:4175](http://localhost:4175) y el juego, en [localhost:4175/juego](http://localhost:4175/juego). La gente, los tuits y lo que contesta OpenAI son inventados, así que no tocas la lista de verdad. No necesitas claves, salvo para probar lo que hay después de «Entrar con X»: [cómo ponerlas](lib/espera/README.md).

Las pruebas se pasan con `npm test`.

## Dónde está cada cosa

Es una web de Next.js, en JavaScript. Tiene dos partes: `espera`, que es lo publicado, y `juego`, que en la web todavía da 404. Están con esos nombres dentro de `app/`, `componentes/` y `lib/`, y lo que comparten está en `lib/comun/`.

Cómo funciona cada una y qué fichero tocar: [la página de espera](lib/espera/README.md) y [el juego](lib/juego/README.md).

## Colaborar

Si el nombre de tu provincia es flojo, [propón otro](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=provincia.yml). De momento están RAMdrid, BarCLIona, 404 Teruel y otras 49.

También puedes [avisar de un fallo](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=fallo.yml) o [proponer una idea para el juego](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=idea.yml). Antes de mandar código, lee [CONTRIBUTING.md](CONTRIBUTING.md). Las PR las apruebo yo, [@jgarcelan](https://x.com/jgarcelan).

Para salir de la lista o contar un fallo de seguridad, mira [SECURITY.md](SECURITY.md).

## Licencia

El código es [MIT](LICENSE). Los límites del mapa son del Instituto Geográfico Nacional (CC BY 4.0), a través de [es-atlas](https://github.com/martgnz/es-atlas). Las tipografías llevan la [SIL Open Font License](lib/espera/fuentes/OFL.txt). La música del teaser es [«Path To Victory»](https://freesound.org/people/UNIVERSFIELD/sounds/704530), de UNIVERSFIELD (CC BY 4.0), recortada.
