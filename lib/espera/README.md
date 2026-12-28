# La página de espera

Es lo que hay publicado en [republicadelsimcluster.tech](https://republicadelsimcluster.tech). Se entra con X, se elige provincia y se recibe un DNIA con un cargo sacado de sus tuits.

`npm run dev` la abre en `http://localhost:4175` con gente inventada. El almacén de Vercel, X, OpenAI y las fotos son de pega: están en `desarrollo/`, que también usan las pruebas. Al parar se borra todo. Lo único que sale a internet son las tipografías y, si pones una arroba que existe, su foto, que tu navegador le pide a Unavatar.

- «Entrar con X» lleva a un X de mentira, donde escribes la cuenta que quieras.
- Para sacar un cargo de un tuit, pega `https://x.com/tu_arroba/status/12345` con la arroba que hayas puesto. Vale cualquier número.
- Si la arroba empieza por `sin`, no se le encuentran tuits. Sirve para ver qué pasa entonces.

## Cómo funciona

**El cargo.** `tuits.js` busca tuits públicos de la persona y `cargo.js` le pide a un modelo de OpenAI tres cargos. Nadie lleva el de otra persona, ni con otro puesto delante. Si no se encuentran tuits, se pide el enlace de uno. Cada alta cuesta unos 0,06 $, y hay topes al día por conexión y entre todo el mundo, en `TOPES`, en `lista.js`.

**Entrar con X** demuestra que la cuenta es tuya. X devuelve un código a `/api/x/vuelve`, con él se le pregunta qué cuenta es, y el permiso se tira. Cuesta 0,01 $ por entrada. Antes se demostraba publicando un tuit, y quien lo hizo sigue dentro. A quien apuntó otra persona le basta con entrar para quedarse con su DNIA.

**La sesión** es una cookie de 400 días que la página no puede leer. Valen cinco navegadores por persona: al entrar en el sexto se cierra el más antiguo. Va con el dominio: si cambia, hay que entrar otra vez. El dominio está en `lib/espera/web.js`, y también en la app de X y en Vercel.

**El mapa**, en `/mapa`, enseña a toda la lista menos a quien se quita. A las primeras personas no se les pidió la provincia: se les puso la de su perfil de X y, si no la decía, salen como «Sin empadronar». Al volver a entrar tienen que ponerla.

**La lista** es un solo JSON privado en Vercel Blob. Los campos están explicados en `lista.js`.

## Qué tocar

| Quiero cambiar | Fichero |
|---|---|
| La portada | `componentes/espera/Portada.jsx` y las piezas que monta: `Alta`, `Ajeno`, `Dentro` y `Teaser` |
| El mapa | `componentes/espera/Mapa.jsx` |
| Nombres y chistes de las provincias | `lib/comun/provincias.js` |
| El dibujo del DNIA | `componentes/espera/Dnia.jsx`; en la tarjeta de X, `lib/espera/tarjeta.js` |
| Lo que sale en X al compartir un enlace | `lib/espera/cabeza.js` |
| El tono de los cargos y lo que queda fuera | `ENCARGO`, en `lib/espera/cargo.js` |
| Entrar con X | `app/api/x`, `lib/espera/x.js` y `lib/espera/galletas.js` |
| Provincia, cargo, mapa y bajas | `app/api/lista/route.js` y `lib/espera/lista.js` |
| Colores | `app/(espera)/estilos.css` |

## Publicar

Se publica sola al fusionar una PR en `main`. No se usa `vercel deploy --prod`.

Cada rama del repositorio crea una vista previa. Las de un fork esperan a que alguien del proyecto las autorice en Vercel. En las vistas previas no hay claves, así que ahí no se puede apuntar nadie ni se gasta nada.

## Administrar la lista

Solo para quien tiene las claves, que van en `.env.lista`. **Estas órdenes tocan la lista real.**

```bash
npm run lista                              # quién hay
npm run lista -- mapa una_arroba no        # la quita del mapa
```

El resto de órdenes están al principio de `scripts/lista.mjs`.
