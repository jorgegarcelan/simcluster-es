# La página de espera

Es lo que hay publicado en [republicadelsimcluster.vercel.app](https://republicadelsimcluster.vercel.app). Quien se apunta deja su arroba y su provincia, y recibe un DNIA con un cargo sacado de sus tuits.

`npm run dev` la abre en `http://localhost:4175` con gente inventada. El almacén de Vercel, X, OpenAI y las fotos son de pega: están en `desarrollo/`, que también usan las pruebas. Al parar se borra todo. Lo único que sale a internet son las tipografías y, si pones una arroba que existe, su foto, que tu navegador le pide a Unavatar.

- Para sellar un DNIA o sacar un cargo de un tuit, pega `https://x.com/tu_arroba/status/12345` con la arroba que hayas puesto. Vale cualquier número.
- Si la arroba empieza por `sin`, no se le encuentran tuits. Sirve para ver qué pasa entonces.

## Cómo funciona

**El cargo.** `tuits.js` busca tuits públicos de la persona y `cargo.js` le pide a un modelo de OpenAI tres cargos. Nadie lleva el de otra persona, ni con otro puesto delante. Si no se encuentran tuits, se pide el enlace de uno. Cada alta cuesta unos 0,06 $, y hay topes al día por conexión y entre todo el mundo, en `TOPES`, en `lista.js`.

**El sello** demuestra que la cuenta es tuya, sin iniciar sesión en X. Se publica el tuit de «Contarlo en X» y se pega su enlace. El autor del tuit dice de quién es la cuenta; una marca al final del enlace que lleva dentro, qué navegador lo escribió. Hasta que se sella, el DNIA es de quien lo apuntó; después, solo de los navegadores que lo han sellado.

**La sesión** es una cookie de 400 días que la página no puede leer. Si cambia el dominio, hay que sellar otra vez.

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
| Altas, sello, sesión y bajas | `app/api/lista/route.js` y `lib/espera/lista.js` |
| Colores | `app/(espera)/estilos.css` |

## Publicar

Se publica sola al fusionar una PR en `main`. No se usa `vercel deploy --prod`.

El proyecto de Vercel es `republicadelsimcluster`. Compila la raíz del repositorio con Next.js; la región está en `vercel.json` y lo que no se sube, en `.vercelignore`. En sus ajustes solo están las claves de producción, `BLOB_READ_WRITE_TOKEN` y `OPENAI_API_KEY`.

Cada rama del repositorio crea una vista previa. Las de un fork esperan a que alguien del proyecto las autorice en Vercel. En las vistas previas no hay claves, así que ahí no se puede apuntar nadie ni se gasta nada.

## Administrar la lista

Solo para quien tiene las claves, que van en `.env.lista`. **Estas órdenes tocan la lista real.**

```bash
npm run lista                              # quién hay
npm run lista -- mapa una_arroba no        # la quita del mapa
```

El resto de órdenes están al principio de `scripts/lista.mjs`.
