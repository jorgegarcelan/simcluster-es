<p align="center">
  <a href="https://republicadelsimcluster.tech"><img src="public/bandera.svg" alt="Bandera de la República del Simcluster" width="120"></a>
</p>

<h1 align="center">República del Simcluster</h1>

<p align="center">
  <strong>El país ficticio que hace entre todos la gente de tech e IA de España en X.</strong><br>
  Entras con X, tus tuits deciden tu cargo y sales en el mapa con tu DNIA.
</p>

<p align="center">
  <a href="https://republicadelsimcluster.tech">Sacar el DNIA</a>
  &nbsp;·&nbsp;
  <a href="https://republicadelsimcluster.tech/mapa">Ver el mapa</a>
  &nbsp;·&nbsp;
  <a href="https://republicadelsimcluster.tech/constitucion">Constitución</a>
  &nbsp;·&nbsp;
  <a href="https://republicadelsimcluster.tech/concursos">Concursos</a>
  &nbsp;·&nbsp;
  <a href="https://republicadelsimcluster.tech/ideas">Ideas</a>
  &nbsp;·&nbsp;
  <a href="https://republicadelsimcluster.tech/hoja-de-ruta">Hoja de ruta</a>
  &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">Contribuir</a>
  &nbsp;·&nbsp;
  <a href="SECURITY.md">Seguridad y datos</a>
</p>

<p align="center">
  <a href="https://github.com/jorgegarcelan/simcluster-es/actions/workflows/ci.yml"><img src="https://github.com/jorgegarcelan/simcluster-es/actions/workflows/ci.yml/badge.svg?branch=main" alt="Pruebas y compilación"></a>
  <a href="#hoja-de-ruta"><img src="https://img.shields.io/badge/etapa-proceso_constituyente-cf2232?labelColor=17141f" alt="Etapa: proceso constituyente"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-1a8f5a?labelColor=17141f" alt="Licencia MIT"></a>
</p>

<p align="center">
  <a href="https://republicadelsimcluster.tech/mapa"><img src="docs/capturas/mapa.webp" alt="El mapa de la República, en verde: cuanta más gente vive en una provincia, más claro es su color, y encima van las fotos. RAMdrid y BarCLIona son las que más tienen. La gente de la captura es inventada"></a>
</p>

## El país

La República del Simcluster tiene bandera, 52 provincias rebautizadas y ningún Gobierno.

Quien entra con X se empadrona en su provincia y recibe un cargo sacado de sus propios tuits, que no puede tener nadie más. Con eso sale en el mapa y se lleva su DNIA, el Documento Nacional de Identidad Artificial, válido hasta que se caiga producción.

Lo demás está por hacer: la moneda, las elecciones, los periódicos, las empresas públicas. Eso se decide y se hace entre todos, y se escribe en la [Constitución](https://republicadelsimcluster.tech/constitucion).

## Hoja de ruta

El país se abre por etapas, en este orden.

| Etapa | Qué pasa |
| --- | --- |
| **1. Proceso constituyente** (ahora) | La gente entra, [jura su cargo](https://republicadelsimcluster.tech/jura), saca su DNIA y sale en el [mapa](https://republicadelsimcluster.tech/mapa). |
| **2. Concursos** (ahora) | La gente propone y vota [lo que le falta al país](https://republicadelsimcluster.tech/concursos): el diseño del DNIA, y la moneda y los billetes. El siguiente también se pide allí. |
| **3. Población simulada** | Llegan vecinos inventados, que opinan de lo que se decide. |
| **4. Elecciones y Gobierno** | Se eligen diputados y, después, presidencia y ministerios. |
| **5. Empresas públicas y bolsa** | Se decide quién las lleva y arranca el índice. |

Cómo funcionarán las que faltan está por hablar. En la [hoja de ruta](https://republicadelsimcluster.tech/hoja-de-ruta) están las preguntas abiertas y la idea con más firmas de cada etapa.

## Cómo sumarte

Solo lo último pide programar. Quien gana un concurso, rebautiza una provincia o manda código queda en el álbum de [fundadores](https://republicadelsimcluster.tech/fundadores).

- **Preséntate a un concurso o vota.** [Los que hay abiertos](https://republicadelsimcluster.tech/concursos) tienen fecha de cierre, y lo que gana entra en la Constitución. Cada uno trae sus reglas, plantillas para bajar y un encargo para copiarlo y pegarlo en tu agente de IA.
- **Cita a quien falta.** Escribes [su arroba](https://republicadelsimcluster.tech/citaciones), eliges el motivo y le mandas en X un papel del Registro Civil.
- **Manda una postal.** Sale de tu provincia y le llega [a otra persona](https://republicadelsimcluster.tech/postales), a su buzón.
- **Vota en el barómetro del CIX.** Son encuestas en X, y el resultado se queda [en la web](https://republicadelsimcluster.tech/barometro).
- **Da tu idea.** Para una etapa, un concurso o la propia web. Se propone [en la web](https://republicadelsimcluster.tech/ideas), entrando con X, y la gente la firma.
- **Enmienda la Constitución.** Puedes proponer que cambie un artículo o que haya [uno nuevo](https://republicadelsimcluster.tech/ideas?etapa=enmiendas).
- **Rebautiza una provincia.** Si el nombre de la tuya es flojo, [propón otro](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=provincia.yml).
- **Avisa de un fallo.** Cuenta también [lo que no se entienda](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=fallo.yml).
- **Manda código.** Coge una de las [cosas por hacer](https://github.com/jorgegarcelan/simcluster-es/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) y empieza por la [guía para contribuir](CONTRIBUTING.md). Las PR las apruebo yo, [@jgarcelan](https://x.com/jgarcelan).

## En este repositorio

Es una web de Next.js, en JavaScript.

| Directorio | Qué contiene |
| --- | --- |
| [`src/app`](src/app) | Las páginas y las rutas. |
| [`src/componentes`](src/componentes) | Lo que se ve, con una carpeta por página: la portada, el mapa, la Constitución, las ideas… En `diseno` están los colores, las letras y las piezas comunes. |
| [`src/lib`](src/lib) | Las reglas y los datos. En `comun` están el mapa, el DNIA, el dinero, las provincias, las etapas, los concursos y los artículos de la Constitución; en `servidor`, lo que habla con la base de datos y con otros servicios. |
| [`db`](db) | Las migraciones de la base de datos y su control. |
| [`desarrollo`](desarrollo) | La gente inventada con la que se trabaja en local. No se publica. |
| [`test`](test) | Las pruebas. |
| [`scripts`](scripts) | Las órdenes para administrar la lista y para dibujar el mapa y la orla. |
| [`docs`](docs) | La arquitectura, la web por dentro y la base de datos. |

## Desarrollo

Requiere **Node.js 24**. No hacen falta claves.

```bash
git clone https://github.com/jorgegarcelan/simcluster-es.git
cd simcluster-es
npm ci
npm run dev      # la web en http://localhost:4175, con gente inventada
npm run check    # las pruebas y la compilación, como en cada PR
```

## Documentación

- [Contribuir](CONTRIBUTING.md): cómo mandar un cambio y qué tiene que cumplir.
- [Arquitectura](docs/arquitectura.md): cómo encajan las piezas y cómo se publica.
- [Diseño](DESIGN.md): las variables, las piezas y el tono de los textos.
- [Marca](BRAND.md): la bandera, los colores y Buril, la letra, para hacer un cartel o una imagen.
- [La web por dentro](docs/por-dentro.md): cómo funciona cada parte y qué fichero tocar.
- [La base de datos](docs/base-de-datos.md): las tablas, las copias de seguridad y cómo se administra.
- [Seguridad y datos](SECURITY.md): qué se guarda, cómo salir de la lista y cómo avisar de un fallo.

## Licencia y créditos

El código es [MIT](LICENSE).

- La idea sale del [DNI open source de @alvarombt](https://x.com/alvarombt/status/2135344853630259272).
- Los límites del mapa son del Instituto Geográfico Nacional (CC BY 4.0), a través de [es-atlas](https://github.com/martgnz/es-atlas). Los de Ceuta y Melilla son elaboración propia con datos extraídos del sitio web del INE, [www.ine.es](https://www.ine.es): su [seccionado de 2023](https://www.ine.es/prodyser/cartografia/seccionado_2023.zip) (CC BY 4.0). En el mapa van más grandes que a su escala, para que se vean.
- Las tipografías llevan la [SIL Open Font License](src/lib/servidor/fuentes/OFL.txt), también [Buril](src/lib/comun/letras/OFL.txt), la de los titulares, que es nuestra y sale de Special Gothic Expanded One.
