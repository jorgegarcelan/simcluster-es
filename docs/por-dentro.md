# La web por dentro

Es lo que hay publicado en [republicadelsimcluster.tech](https://republicadelsimcluster.tech). Se entra con X, se elige provincia y se recibe un DNIA con un cargo sacado de sus tuits.

`npm run dev` la abre en `http://localhost:4175` con gente inventada. La base de datos, el almacén de Vercel, los tuits, OpenAI y las fotos son de pega: están en `desarrollo/`, que también usan las pruebas. Al parar se borra todo. Lo único que sale a internet son las tipografías, la entrada con X y las fotos de perfil.

- «Entrar con X» es el de verdad, y X cobra cada entrada. Pon `X_CLIENT_ID` y `X_CLIENT_SECRET` en `.env.local` y da de alta `http://127.0.0.1:4175/api/x/vuelve` en tu app de [console.x.com](https://console.x.com). Sin claves se ve la página, pero no se puede entrar.
- Para sacar un cargo de un tuit, pega `https://x.com/tu_arroba/status/12345` con tu arroba. Vale cualquier número.

## Cómo funciona

**El cargo.** `tuits.js` busca en internet tuits públicos de la persona, y con ellos y su bio de X `cargo.js` le pide a un modelo de OpenAI tres cargos. Nadie lleva el de otra persona, ni con otro puesto delante. Si no se encuentran tuits, se pide el enlace de uno. Cada alta cuesta dinero, y por eso hay topes al día por conexión y entre todo el mundo, en `TOPES`, en `lista.js`.

**Entrar con X** demuestra que la cuenta es tuya. X devuelve un código a `/api/x/vuelve`, con él se le pregunta qué cuenta es, y el permiso se tira. En la misma respuesta vienen la foto, que se guarda en lugar de la que hubiera, y la bio, que va en una cookie de una hora hasta que sale el cargo. X cobra cada entrada, y si contesta 403 es que la app no tiene un plan que lo permita. Antes se demostraba publicando un tuit, y quien lo hizo sigue dentro. A quien apuntó otra persona le basta con entrar para quedarse con su DNIA.

**La sesión** es una cookie de 400 días que la página no puede leer. Se renueva en cada visita, y con ella abierta `/api/x` no vuelve a mandar a X, que cobra cada vez. Al cerrarla, la clave de ese navegador deja de valer. Valen cinco navegadores por persona: al entrar en el sexto se cierra el más antiguo. Va con el dominio: si cambia, hay que entrar otra vez. El dominio está en `src/lib/comun/web.js`, y también en la app de X y en Vercel.

**El mapa**, en `/mapa`, enseña a toda la lista menos a quien se quita. A las primeras personas no se les pidió la provincia: se les puso la de su perfil de X y, si no la decía, salen como «Sin empadronar». Al volver a entrar tienen que ponerla.

**La hoja de ruta**, en `/hoja-de-ruta`, sale de `src/lib/comun/etapas.js`: las que llevan `ahora` están abiertas. La tabla y la insignia del README se cambian a la vez, y una prueba avisa si no coinciden. Las ideas se guardan con el `id` de su etapa, así que se pueden reordenar sin tocar la base.

**Los concursos**, en `/concursos`, salen de `src/lib/comun/concursos.js`: qué se pide, qué se hace con lo que gane y hasta cuándo. Se presenta y vota quien ha entrado con X: una candidatura y un voto por persona en cada uno, y nadie vota la suya. El voto es secreto: la web solo da el recuento. Gana la más votada y, si empatan, la que se presentó antes. Al pasar la fecha se cierra solo. Entonces hay que apuntar lo que ha ganado en `gano`, porque quien se va de la lista se lleva su voto y el recuento puede cambiar. Lo que gana se pone en la web a mano.

**Las ideas**, en `/ideas`. Las propone y las firma quien ha entrado con X: tres al día por persona, 280 caracteres, sin enlaces ni menciones. Salen al momento, sin revisión previa. Cada cual puede retirar las suyas, y quien está en `MODERA`, en `participa.js`, las de cualquiera, también en los concursos. Al quitarse alguien de la lista se van sus ideas y sus firmas.

**La lista** está en Postgres, en Supabase, y solo la toca el servidor. `lista.js` es la única puerta, y las ideas y los concursos pasan por ella para cambiar algo: la conexión está en `base.js`, y las tablas, en [`db/migraciones`](../db/migraciones). Si la base no contesta, se dice y se puede probar otra vez. Las fotos siguen en Vercel Blob, y cada noche se guarda ahí una copia de la lista.

## Qué tocar

| Quiero cambiar | Fichero |
|---|---|
| La portada | `src/componentes/portada/Portada.jsx` y las piezas que monta: `Alta`, `Ajeno`, `Dentro` y `Teaser` |
| La barra de arriba y el menú del perfil | `src/componentes/comun/Barra.jsx` |
| El mapa | `src/componentes/mapa/Mapa.jsx` |
| Las etapas y lo que falta por decidir | `src/lib/comun/etapas.js`; el dibujo, en `src/componentes/ruta/Ruta.jsx` |
| Las ideas | `src/componentes/ideas/Ideas.jsx`, `src/app/api/ideas/route.js` y `src/lib/servidor/ideas.js`; lo que se admite, en `src/lib/comun/textoDeIdea.js` |
| Abrir un concurso, o cambiar su fecha o sus textos | `src/lib/comun/concursos.js` |
| Cómo se ven y cómo funcionan los concursos | `src/componentes/concursos/Concurso.jsx` y `Concursos.jsx`, `src/app/api/concursos/route.js` y `src/lib/servidor/concursos.js` |
| La página «Qué es» | `src/componentes/que-es/QueEs.jsx` |
| Nombres y chistes de las provincias | `src/lib/comun/provincias.js` |
| El dibujo del DNIA | `src/componentes/portada/Dnia.jsx`; en la tarjeta de X, `src/lib/servidor/tarjeta.js` |
| Lo que sale en X al compartir un enlace | `src/lib/servidor/cabeza.js` |
| El tono de los cargos y lo que queda fuera | `ENCARGO`, en `src/lib/servidor/cargo.js` |
| Entrar con X | `src/app/api/x`, `src/lib/servidor/x.js` y `src/lib/servidor/galletas.js` |
| Provincia, cargo, mapa y bajas | `src/app/api/lista/route.js` y `src/lib/servidor/lista.js` |
| Las tablas | Un fichero nuevo en `db/migraciones`: [cómo](base-de-datos.md#cambiar-las-tablas) |
| Las copias de seguridad | `src/lib/servidor/copia.js` y `src/app/api/copia` |
| Colores | `src/app/estilos.css` |

## Publicar

Se publica sola al fusionar una PR en `main`. No se usa `vercel deploy --prod`.

Cada rama del repositorio crea una vista previa. Las de un fork esperan a que alguien del proyecto las autorice en Vercel. En las vistas previas no hay claves: no se puede apuntar nadie ni se gasta nada, y tampoco se cargan la gente, las ideas ni las candidaturas.

## Administrar la lista

Solo para quien tiene las claves, que van en `.env.lista`. **Estas órdenes tocan la lista real.**

```bash
npm run lista                              # quién hay
npm run lista -- mapa una_arroba no        # la quita del mapa
```

El resto de órdenes están al principio de `scripts/lista.mjs`. Para restaurar una copia está `npm run base`, y para ver qué migraciones hay puestas, `npm run migraciones`: mira [docs/base-de-datos.md](base-de-datos.md).
