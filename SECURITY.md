# Seguridad y datos

## Avisar de un fallo

Si puedes entrar como otra persona, cambiarla o quitarla, ver algo que debería ser privado o hacer que se gaste dinero de más, no abras un aviso público. Usa [«Report a vulnerability»](https://github.com/jorgegarcelan/simcluster-es/security/advisories/new), que solo lo ve quien mantiene el proyecto.

Pruébalo en tu ordenador con `npm run dev`, que no toca la lista real. No hagas pruebas con el DNIA de otra persona en la web publicada.

No pongas claves, cookies, enlaces personales (`/u/arroba-código`) ni datos de otras personas en avisos, pruebas o capturas.

## Quitarte de la lista

Entra con X en [la página](https://republicadelsimcluster.tech) y pulsa «Quitarme de la lista». Sirve también si te apuntó otra persona. Si no puedes, escribe a [@jgarcelan en X](https://x.com/jgarcelan).

## Qué guarda la página de espera

- La arroba, el número, la fecha, la provincia, el cargo con su motivo y las otras propuestas, y si has pedido no salir en el mapa.
- La foto de perfil de X, que se borra cuando te quitas.
- Si has entrado con X, y un resumen de la clave de cada navegador. La clave no se guarda, y el permiso que da X tampoco: se usa una vez, para saber tu arroba, tu foto y tu bio. De quien selló su DNIA con un tuit, el número del tuit.
- Para los topes diarios, un resumen de la IP con una sal que cambia cada día. La IP no se guarda.

Tus tuits y tu bio no se guardan en la lista. La bio va en una cookie de tu navegador, que caduca en una hora. Para sacar el cargo se le mandan a OpenAI la bio y los tuits que son públicos, con la opción de no almacenar la conversación. OpenAI puede retenerlos hasta 30 días para vigilar abusos.

En el mapa se ven la arroba, la foto, la provincia y el cargo. La lista está en un almacén privado de Vercel y no está en este repositorio.

Lo que guarda el juego, que aún no está publicado, está en [su README](lib/juego/README.md).
