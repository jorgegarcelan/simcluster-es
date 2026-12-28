# Seguridad y datos

## Avisar de un fallo

Si puedes apuntar, sellar, cambiar o quitar a otra persona, ver algo que debería ser privado o hacer que se gaste dinero de más, no abras un aviso público. Usa [«Report a vulnerability»](https://github.com/jorgegarcelan/simcluster-es/security/advisories/new), que solo lo ve quien mantiene el proyecto.

Pruébalo en tu ordenador con `npm run dev`, que no toca la lista real. No hagas pruebas con el DNIA de otra persona en la web publicada.

No pongas claves, cookies, enlaces personales (`/u/arroba-código`) ni datos de otras personas en avisos, pruebas o capturas.

## Quitarte de la lista

Entra en [la página](https://republicadelsimcluster.tech) desde el navegador con el que te apuntaste y pulsa «Quitarme de la lista». Si te apuntaste en [la dirección de antes](https://republicadelsimcluster.vercel.app), entra por ella, que es donde te reconoce. Desde otro navegador, sella antes tu DNIA. Si te ha apuntado otra persona o no puedes, escribe a [@jgarcelan en X](https://x.com/jgarcelan).

## Qué guarda la página de espera

- La arroba, el número, la fecha, la provincia, el cargo con su motivo y las otras propuestas, y si has pedido no salir en el mapa.
- La foto de perfil de X, que se borra cuando te quitas.
- El número del tuit con el que sellaste, y un resumen de la clave de cada navegador. La clave no se guarda.
- Para los topes diarios, un resumen de la IP con una sal que cambia cada día. La IP no se guarda.

Tus tuits no se guardan. Para sacar el cargo se le mandan a OpenAI los que son públicos, con la opción de no almacenar la conversación. OpenAI puede retenerlos hasta 30 días para vigilar abusos.

En el mapa se ven la arroba, la foto, la provincia y el cargo. La lista está en un almacén privado de Vercel y no está en este repositorio.

Lo que guarda el juego, que aún no está publicado, está en [su README](lib/juego/README.md).
