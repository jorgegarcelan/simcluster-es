# La web por dentro

Es lo que hay publicado en [republicadelsimcluster.tech](https://republicadelsimcluster.tech). Se entra con X, se elige provincia y se recibe un DNIA con un cargo sacado de sus tuits.

`npm run dev` la abre en `http://localhost:4175` con gente inventada. La base de datos, el almacén de Vercel, los tuits, el modelo de IA, la revisión de lo que se presenta a un concurso, GitHub y las fotos son de pega: están en `desarrollo/`, que también usan las pruebas. Al parar se borra todo. Lo único que sale a internet son las tipografías, la entrada con X y las fotos de perfil.

- «Entrar con X» es el de verdad, y X cobra cada entrada. Pon `X_CLIENT_ID` y `X_CLIENT_SECRET` en `.env.local` y da de alta `http://127.0.0.1:4175/api/x/vuelve` en tu app de [console.x.com](https://console.x.com). Sin claves se ve la página, pero no se puede entrar.
- Para sacar un cargo de un tuit, pega `https://x.com/tu_arroba/status/12345` con tu arroba. Vale cualquier número.

## Cómo funciona

**El cargo.** `tuits.js` busca en internet tuits públicos de la persona, y con ellos y su bio de X `cargo.js` le pide a un modelo de IA tres cargos. Nadie lleva el de otra persona, ni con otro puesto delante. Si no se encuentran tuits, se pide el enlace de uno. Cada alta cuesta dinero, y por eso hay topes al día por conexión y entre todo el mundo, en `TOPES`, en `lista.js`.

**Entrar con X** demuestra que la cuenta es tuya. X devuelve un código a `/api/x/vuelve`, con él se le pregunta qué cuenta es, y el permiso se tira. En la misma respuesta vienen la foto, que se guarda en lugar de la que hubiera, y la bio, que va en una cookie de una hora hasta que sale el cargo. X cobra cada entrada, y si contesta 403 es que la app no tiene un plan que lo permita. Antes se demostraba publicando un tuit, y quien lo hizo sigue dentro. A quien apuntó otra persona le basta con entrar para quedarse con su DNIA.

Al entrar se acaba en la portada, que pide la provincia y sella el DNIA. Quien sale de `/ideas`, de una idea, de un concurso o de una candidatura vuelve a esa página, para que pueda firmar o votar:

- El enlace lo hace `entraDesde`, en `src/lib/comun/vuelta.js`, y la página va y vuelve en la cookie del viaje, como el motivo de una citación. Las que valen son una lista cerrada, que se mira en el servidor al salir y al llegar. Con cualquier otra dirección se acaba en la portada.
- También vuelve quien entra por primera vez. Firmar y votar no piden provincia, y que le falta se lo dicen la portada y su buzón.
- Si algo falla o se cancela, se acaba en la portada, que es la que explica qué ha pasado.
- De lo que se estuviera mirando en `/ideas`, como una etapa, no se guarda nada: se vuelve a la lista entera.

**Quién es quién** lo dice el número que da X a cada cuenta, no la arroba, que se puede dejar y la puede coger otra persona. Lo mira `entra`, en `lista.js`:

- Si alguien cambia de arroba en X, al volver a entrar se le cambia aquí y conserva todo lo suyo. Sus enlaces de antes dejan de funcionar, porque llevan la arroba.
- Si alguien se queda con una arroba que en la lista es de otra cuenta, no entra, y se le dice que escriba. Se arregla solo cuando la otra persona entra con su arroba nueva. Si ya no va a volver, se la quita con `npm run lista -- quita arroba`, que borra todo lo suyo.
- Quien entró antes de que se guardara el número lo tiene vacío hasta que vuelva a entrar con X. `npm run lista -- cuentas` se lo pregunta a X y lo pone. Mientras esté vacío, con la arroba basta.

**La sesión** es una cookie de 400 días que la página no puede leer. Se renueva en cada visita, y con ella abierta `/api/x` no vuelve a mandar a X, que cobra cada vez. Al cerrarla, la clave de ese navegador deja de valer. Valen cinco navegadores por persona: al entrar en el sexto se cierra el más antiguo. Va con el dominio: si cambia, hay que entrar otra vez. El dominio está en `src/lib/comun/web.js`, y también en la app de X y en Vercel.

**La toma de posesión**, en `/jura`, es por donde se entra: cuenta qué es esto mientras se hace. Son cuatro escenas, con una cosa que hacer en cada una: la bandera, el mapa con quien ya vive aquí, donde se dice de dónde se viene, la fórmula con la que se jura y la cartera, que se abre y lleva dentro el DNIA y lo que se puede hacer con el cargo.

- Se puede hacer casi entera sin haber entrado. Lo que se elige se queda en la pestaña mientras se va a X, y al volver sigue sola: pone la provincia, busca el cargo y lo jura. Si algo falla se para ahí y lo dice.
- Quien vive fuera y dice el país ve la placa de su embajada y, si no estaba abierta, la abre ahí mismo, además de llevarse el cargo. Quien ya estaba y no había dicho el país puede decirlo entonces.
- Hace falta haber entrado con X y tener cargo. Se jura una vez: consta lo primero que se dijo, aunque después cambie el cargo. Las fórmulas están en `src/lib/comun/jura.js`. Son las que son por lo mismo que los motivos de las citaciones, y su `id` se guarda, así que no se cambia.
- Deja rastro en el Boletín de ese día, en el pasaporte, con un visado, y en «Mi despacho». La cartera la entrega quien juró antes, y eso no se guarda: sale de las fechas.
- No hay que pasar por ella. «Ahora no» devuelve a la página de antes, y se puede entrar con X como siempre. Quien ya ha jurado la vuelve a ver cuando quiera.
- Lo que se puede hacer con un cargo está en `ACTOS`, en `src/componentes/jura/Actos.jsx`, y se rellena con lo que hay ese día. Si sale algo nuevo que se haga a menudo, se añade ahí.
- A quien llega por un enlace a cualquier otra página le salta una notificación que lleva a ella, y a quien tiene cargo y no lo ha jurado, también.
- El equipo ve cuánta gente ha jurado en el inicio de `/administracion`.

**El mapa**, en `/mapa`, enseña a toda la lista menos a quien se quita. Cada provincia es de un verde más claro cuanta más gente vive en ella, y lleva las fotos que quepan. A las primeras personas no se les pidió la provincia: se les puso la de su perfil de X y, si no la decía, salen como «Sin empadronar». Al volver a entrar tienen que ponerla.

**Las embajadas.** Quien marca «Vivo fuera de España» puede decir además en qué país. Su provincia sigue siendo `00`, y el país va aparte, con un código de la lista cerrada de `src/lib/comun/embajadas.js`. Donde saldría Localhost sale entonces su embajada: en el DNIA, en el pasaporte y en la Constitución. En el mapa, la ficha de Localhost lleva a la gente por embajadas, y al final a quien no ha dicho el país.

- A quien ya estaba en Localhost se lo recuerdan la portada, la ficha de Localhost y un hueco a lápiz en su pasaporte, que solo ve esa persona. `/perfil#sitio` abre el formulario directamente. De quien vive fuera y eligió una provincia no se sabe nada: tiene que cambiarla.
- El nombre de cada embajada es el del país. Para ponerle otro se añade detrás, en ese mismo fichero: `PT: ['Portugal', 'El nombre nuevo']`.
- La abre la primera persona que llega y sale en el mapa. Se guarda en la tabla `embajadas`, con el día y su número, porque no se pierde: su pasaporte dice «Abre la embajada en…» mientras está al frente, e «Inauguró la embajada en…» si se muda o vuelve a España. El cargo no cambia.
- Quien se muda antes de un día no la ha abierto, y pasa a quien llegó después. Así no cuenta equivocarse de país, ni recorrerlos para juntar sellos. Lo hace la base, con el disparador `mueve_embajada`.
- El número es el orden en que se abrieron y no cambia. Si una se deshace antes de un día, el suyo se lo queda la siguiente que se abra ese día.
- Una embajada no se cierra. Si se va todo el mundo, el puesto queda vacante.
- Al frente está quien lleva más tiempo de quienes salen en el mapa. No se guarda: lo calcula la base, en `al_frente`, en la vista `gente`. Si no es quien la abrió, su visado dice «Al frente de la embajada en…». Quien vuelve de otro país va detrás; quien vuelve a salir en el mapa recupera el sitio. Lo que sí se guarda, en `embajadores`, es quién ha estado al frente y desde cuándo, porque después ya no se puede saber. Menos de un día no cuenta.
- Si quien la abrió se va de la lista, se borra su nombre y la embajada sigue abierta. Si se quita del mapa, solo ve ese sello en el suyo.
- Cada una tiene su página, `/embajadas/ch`, con el código del país, que no cambia: la placa, quién está al frente, su historia y quién vive allí. La de un país donde aún no hay nadie dice cómo se abre, y si el país no existe sale la página de siempre. En `/embajadas` están todas. Se llega desde el mapa, los pasaportes y «Qué es».
- Al abrir una, la portada y el perfil dan un botón para contarlo en X. La imagen del enlace es la placa, sin nadie, para que dé igual quién se quite después.

**Las provincias.** En `/provincias` están las 52, primero donde más gente vive, y cada una tiene su página, `/provincias/28`, con el código del INE, que no cambia aunque cambie el nombre. Las cuentas las hace `src/lib/comun/provincia.js` con la gente del mapa. Solo se guarda quién estrenó cada una.

- La estrena la primera persona que llega y sale en el mapa. Se guarda en la tabla `estrenos`, con el día, y su página lo dice aunque luego se mude. Lo apunta la base, con el disparador `mueve_estreno`.
- Quien se muda antes de un día no la ha estrenado. Si queda una persona, pasa a ser suya. Si quedan varias, no se sabe cuál llegó antes, y se queda sin nombre. Si no queda nadie, vuelve a estar por estrenar.
- De las que ya tenían gente cuando se empezó a apuntar no se sabe quién las estrenó, y no se dice nada.
- Una provincia se estrena una vez. Si se queda vacía, no vuelve a «Por estrenar»: sale en «Sin nadie ahora», y su página busca a alguien, no a la primera persona.
- Si quien la estrenó se quita del mapa o se va de la lista, queda el día, sin nombre.
- De cuándo se mudó cada cual no se guarda nada. Por eso la historia dice cuándo llegó a la República quien vive allí ahora.
- La imagen que enseña X, `/provincias/28/cartel.png`, dice cuánta gente vive y con quién se pica, y no lleva a nadie. Su dirección cambia cuando cambia lo que se ve.
- Localhost no tiene página: son las embajadas.

**La gente.** En `/gente` está quien sale en el mapa, primero quien acaba de llegar. Se busca por arroba, cargo o provincia en el navegador, con lo que ya ha llegado. El cargo del día sale de la fecha y de quien estaba antes de hoy, así que no cambia porque llegue alguien.

**Las citaciones.** En `/citaciones` se escribe una arroba, se elige un motivo y sale el tuit para mandarle a esa persona su papel, `/citaciones/arroba`. No hace falta haber entrado, y no se guarda a quién se cita: va en la dirección.

- Los motivos están en `src/lib/comun/citaciones.js`. Son los que son para que nadie escriba otra cosa con el nombre de alguien. Su `id` va en los enlaces ya publicados, así que no se cambia.
- A quien ya ha entrado con X no se le puede citar. Si alguien se ha quitado del mapa no se dice que está, y se le trata como a quien no ha venido.
- El papel pasa de «Urgente» a «Compareció» cuando esa persona entra con X. La imagen de X, `/citaciones/arroba/papel.png`, no cambia: no mira la lista ni lleva foto.
- Se llega desde el panel, desde la barra y desde el buscador de `/gente`, cuando no encuentra a nadie con esa arroba.
- La tabla `citaciones` solo lleva dos cuentas por día y por motivo. `citas` sube al pulsar «Citar en X», con `/api/citaciones`, hasta 50 veces al día por conexión. `entran` sube cuando alguien entra por primera vez con el botón de su papel: el motivo va y vuelve de X en la cookie del viaje. El equipo las ve en `/administracion/citaciones`.

**Las postales.** En `/postales` se escribe a quién y se elige qué decirle. Sale de donde vive quien la manda y llega al buzón de la otra persona. Cada una tiene su página, `/postales/` y su `id`, para publicarla en X o romperla.

- La manda quien ha entrado con X y ha dicho dónde vive, y se le puede mandar a quien sale en el mapa. A quien aún no ha entrado con X le espera en el buzón. Una al día a cada persona, y diez al día en total. Las reglas están en `src/lib/servidor/postales.js`.
- Los mensajes están en `src/lib/comun/postales.js`. Son los que son por lo mismo que los motivos de las citaciones, y su `id` se guarda con cada postal, así que no se cambia. Tienen que caber en el dibujo, y lo mira `test/postales.test.mjs`.
- A quien no está en la lista y a quien se ha quitado del mapa se les trata igual, para no decir quién está.
- La página de una la abre cualquiera que tenga el enlace: por eso el `id` es largo y al azar, no sale en los buscadores, no se cuenta en las visitas ni se escribe en el pie.
- El sello lleva el escudo y no una cara: las caras en los sellos son de los fundadores.
- El equipo ve cuántas hay y con qué mensaje en `/administracion/postales`. Quién escribe a quién, no.

**El barómetro del CIX**, el Centro de Investigaciones de X. En `/barometro` salen las encuestas que quien lleva la web publica en X: la que está abierta, el último resultado y los anteriores. Se vota en X, y el resultado sale tal cual, sin cocina. Lo lleva `src/lib/servidor/barometro.js`.

- No hay que dar de alta ninguna. La web busca en los posts de los últimos siete días de la cuenta número 1 los que dicen «barómetro del CIX», con tilde o sin ella, y llevan una encuesta. Que es esa cuenta lo mira por su número de X, no por la arroba. Otra persona que escriba lo mismo no sale.
- La pregunta es lo que va entre «¿» y «?» en el post. Si no hay nada así, el texto entero, sin enlaces.
- Mientras está abierta se dice cuántos votos lleva y no quién va ganando. X lo cuenta, y el servidor lo tira antes de guardar: no está en la base, ni en la página, ni en `/administracion`.
- X no se mira en cada visita, porque cobra cada lectura. Se mira cuando alguien entra en la página y hace más de un cuarto de hora de la última vez, o más de tres minutos si falta un resultado. El turno se apunta en la base, en `estado`, antes de preguntar: así, aunque entre mucha gente a la vez o X falle, va una sola petición. La página contesta con lo que hay y la lectura se hace después, salvo que se acabe de cerrar una, que la espera.
- La tarea de cada noche también mira, para que no se pierda un resultado si no entra nadie. Las que están sin cerrar se piden por su número, así que no importa que hayan pasado los siete días.
- Con el resultado guardado ya no se vuelve a leer. Si el post se borra en X antes, la encuesta se borra sola en la siguiente lectura. Si se borra después, hay que retirarla a mano.
- Cada resultado tiene su enlace, `/barometro/` y el número del post, con su imagen para X. La web no publica nada: el botón abre X con el texto escrito.
- En `/administracion/barometro`, el superadmin ve cuándo se miró X por última vez, puede mirarlo en el momento y puede retirar una encuesta. La fila se queda, marcada, para que la siguiente lectura no la traiga otra vez. No se puede deshacer desde la web.
- Necesita `X_ENCUESTAS_BEARER_TOKEN`. Sin esa clave no se llama a X, y la página dice que no hay ninguna encuesta. No es `X_BEARER_TOKEN`, que cambia de dónde salen los cargos. En local y en las pruebas, X es de mentira: las encuestas inventadas están en `desarrollo/gente.mjs`.

**El Boletín Oficial del Simcluster, o BOS.** Sale un número al día desde el 27 de diciembre de 2026. `/boletin` es el de hoy, que sigue abierto, y `/boletin/3`, el tercero. Lleva las altas, los cargos, las tomas de posesión, las embajadas, las ideas y las candidaturas de ese día. De los votos no dice nada.

- Los números no se guardan: los rehace `src/lib/comun/boletin.js` con lo que hay ahora. Quien se va o se quita del mapa sale también de los de antes, y lo que se retira, también.
- Un cargo sale el día en que llegó su persona, porque de cuándo se le dio no se guarda nada. Quien llegó antes de que se guardara la fecha sale en el número 1.

**Las imágenes que enseña X.** Además de cada persona, cada provincia, cada embajada, cada citación, cada postal y cada idea, tienen la suya el panel, el mapa, la Constitución, los concursos, los fundadores, las ideas, la página de citar, la de las postales, el barómetro, cada resultado suyo y cada número del Boletín. Las demás páginas llevan la general, `/og.png`. Se dibujan en `tarjeta.js`, con los materiales de `materiales.js` y los fondos de `src/lib/servidor/fondos`, y ninguna de las de las páginas lleva a nadie.

- Las del panel, el mapa y los concursos llevan un dato que cambia. Su dirección acaba en `?v=` y ese dato, para que X no enseñe la vieja. La página lo mira cada cinco minutos.
- La de cada concurso sin cerrar es la misma papeleta, con `?de=` y su `id`. Si todavía no se vota, dice desde cuándo.
- Quien pide el voto comparte `/concursos/dnia/` y el `id` de su candidatura, y X enseña su primera imagen y su nombre. Es la misma página del concurso, abierta por ahí. Va en la dirección y no detrás de una `#`, que X no manda. La imagen no dice de quién es, cuántos votos lleva ni quién la ha votado. Cuando la enseña otra persona, el enlace lleva `?ajena`: sale la misma papeleta sin «Vota» y con la casilla vacía, para que no parezca el voto de quien lo publica. Si la candidatura se ha retirado o no existe, sale la papeleta del concurso. Lo hacen `cabezaDelConcurso.js` y `papeletaDe`, en `tarjeta.js`.
- Si la base falla o tarda más de cuatro segundos, salen sin cifras. De eso se encarga `siLlega`, en `cabeza.js`.
- La última de cada una se guarda en memoria, con `responde`, para no volver a dibujarla cada vez que alguien la pide. De las candidaturas, solo las últimas que se han pedido.
- La general y las de la Constitución, los fundadores, las ideas y la página de citar solo cambian con el código, y se dibujan al publicar. El libro de la Constitución es `public/menu/libro.webp`, el mismo que lleva el menú: una captura del de su página, que hay que volver a sacar si cambia la tapa.
- La de un número del Boletín solo lleva el número y la fecha. Quien se va sale también de los números de antes, y una imagen que X ya ha guardado no se puede corregir.
- Ninguna pasa de 600 KB, que es lo que admite WhatsApp para enseñarla. Lo mira una prueba.
- Una ruta de imagen nueva que no se dibuje al publicar se apunta en `outputFileTracingIncludes`, en `next.config.mjs`. Si no, en Vercel sale sin letras y sin fondo.

**El perfil**, en `/perfil`, es un pasaporte: el DNIA, un visado por cada cosa que has hecho, lo que has presentado y los trámites, como cambiar de provincia o de país, cerrar la sesión o quitarte de la lista. Los visados no se guardan: salen de la jura, de los concursos, de las ideas y de las embajadas. El enlace de cada DNIA, `/u/…`, enseña el pasaporte de esa persona, sin los trámites y sin decir si ha votado. Desde él se la puede presentar en X, con `presenta`, de `src/lib/comun/gente.js`: con su cargo, sin mencionarla y solo si sale en el mapa.

**Mi despacho**, en `/perfil/despacho`, es la otra página del perfil, y solo la ve cada cual: el cargo en la placa de la puerta, el acta de su toma de posesión, de quién recibió la cartera y a quién se la dio, su embajada y lo que puede hacer con el cargo. La bandeja de asuntos está vacía hasta que haya Gobierno, y lo dice. Las páginas del perfil están en `PAGINAS`, en `src/componentes/perfil/Paginas.jsx`.

**El panel del país**, en `/panel`, es el mismo para todo el mundo, y arriba le propone a cada cual lo que puede hacer. Nada de lo que enseña se guarda: las cuentas las hace `src/lib/comun/panel.js` en el navegador.

- `/api/panel` da la gente del mapa, por orden de llegada y con la fecha, y las embajadas abiertas. Los votos, las candidaturas y las ideas salen de sus rutas de siempre. Los avisos abiertos en GitHub, que son la deuda técnica, van en `/api/fundadores`, que se guarda una hora. Si no llegan, ese indicador no sale.
- Quien se quita del mapa no cuenta en ninguna cifra. Quien se apuntó el primer día no tiene fecha guardada, y se le cuenta en el 27 de diciembre de 2026.
- Solo se compara con ayer, o se dibuja una línea, lo que lleva fecha: la gente y las ideas. Del paro o del suelo vacío no se guarda cómo estaban, así que no se dice.
- Las tareas dependen de lo que le falta a cada persona, y llevan la cifra que mueven, antes y después. Para avisar a alguien se ofrece a una sola persona, que sale de la arroba de quien mira: así no le escribe todo el mundo a la misma.
- A quien está en la lista y no ha entrado con X, lo primero que le dice es eso, con lo que gana, en `ganas`. Ahí solo va lo que hoy es verdad: si cambia lo que se puede hacer sin entrar, hay que cambiarlo.
- Del concurso sale el recuento, y nunca quién ha votado.
- Quien ya tiene el DNIA sellado, con cargo y provincia, entra por aquí: si abre `/`, un guion en línea lo lleva al panel, y la bandera de la barra también. Al volver de X sí pasa por la portada, que es donde se sella. A los demás la portada les pide lo que falta, de una en una y con un solo botón amarillo: la provincia, el cargo y, si solo queda eso, entrar con X. Está en `src/componentes/comun/alPanel.js`.

**La hoja de ruta**, en `/hoja-de-ruta`, sale de `src/lib/comun/etapas.js`: las que llevan `ahora` están abiertas. La tabla y la insignia del README se cambian a la vez, y una prueba avisa si no coinciden. Las ideas se guardan con el `id` de su etapa, así que se pueden reordenar sin tocar la base.

**La Constitución**, en `/constitucion`, sale de dos ficheros: `src/lib/comun/constitucion.js` dice qué títulos y artículos hay y en qué orden, y `src/componentes/constitucion/articulos.jsx`, lo que dice cada uno. Es un archivador con una hoja por artículo, así que se le pueden meter hojas donde haga falta: los números se cuentan solos. El `id` de un artículo no se cambia, porque es su dirección y con él se guardan sus enmiendas. Cada uno tiene además su página, `/constitucion/` y el `id`, que abre el archivador por esa hoja: es la que se comparte en X, que no manda lo que va detrás de una `#`. Lo que se cuenta de él sale solo de su texto, en `comparte.js`. Los que están en concurso tienen un hueco, que se rellena solo: a lápiz con lo que va ganando y a tinta cuando se cierra. La firma quien ha entrado con X y sale en el mapa. No se guarda aparte: quien se quita del mapa o de la lista se lleva su firma.

**Las enmiendas** son ideas que dicen de qué artículo van: cambian uno que ya está o añaden uno nuevo. Se proponen y se firman en `/ideas`, con los mismos topes, y salen grapadas a su artículo en la Constitución. Aprobar una es cambiar el texto a mano, en una PR. Hay artículos que no las admiten, los que llevan `true`: el de la bandera, los que decide un concurso y el que dice lo que no se toca.

**Los fundadores**, en `/fundadores`, son quien empezó el país y, detrás, quienes han dejado algo hecho, por orden de llegada: un cambio en `main`, un nombre de provincia que se ha quedado o un concurso ganado. Los dos primeros salen de GitHub. Antes de todo eso va la idea, el DNI open source de @alvarombt, que está escrita en `src/lib/servidor/fundadores.js`. Para que cuente un nombre, su aviso tiene que llevar la etiqueta `provincias` y cerrarlo como completado alguien que no sea quien lo abrió; al fusionar una PR con `Closes #número` se cierra así. La respuesta vale una hora, porque GitHub deja preguntar sesenta veces por hora.

**Los concursos**, en `/concursos`, salen de `src/lib/comun/concursos.js`: qué se pide, cuántas imágenes caben y cuáles hacen falta, qué se hace con lo que gane y hasta cuándo. La fecha se puede cambiar después desde `/administracion`, y entonces manda la de la base. Se presenta y vota quien ha entrado con X: una candidatura y un voto por persona en cada uno, y nadie vota la suya. El voto es secreto: la web solo da el recuento. Gana la más votada y, si empatan, la que se presentó antes. Donde solo cabe uno, como en el panel, sale el que se cierra antes. Al pasar la fecha se cierra solo. Entonces hay que apuntar en `/administracion` lo que ha ganado, porque quien se va de la lista se lleva su voto y el recuento puede cambiar. En la Constitución sale solo, y el dinero cambia solo en toda la web; lo demás se pone a mano, como el diseño del DNIA, que hay que programar en `dnia.js`.

**Un concurso que espera.** Con `desde` en `concursos.js`, hasta ese día no se vota: sale en la lista con el día en que empieza, detrás de los que se votan. Hay dos casos:

- Todavía no ha empezado. Se ven las bases y las plantillas, y no se presenta nadie.
- Está aplazado, con `aplazado: true`: ya se votaba y se ha parado. Las candidaturas y los votos se quedan como están, se puede presentar y retirar lo propio, y lleva un tampón. Cuando llega el día se vuelve a votar solo.

Que espere no es que esté cerrado: no ha ganado nadie, y `/api/concursos` contesta `abierto` y `espera`. Lo comprueba el servidor, en `noAdmite` y en `vota`. Qué se puede hacer mientras está aplazado lo dice `sePresenta`, en `concursos.js`. La fecha en que empieza o vuelve solo se cambia en el código, y una fecha de cierre anterior a esa, guardada en la base, no cuenta.

**Pedir un concurso.** Debajo de los abiertos, en `/concursos#siguiente`, se pide el siguiente y se firman los que ha pedido otra gente. Cada petición es una idea de la etapa «concursos» que empieza por «Un concurso para», así que tiene los topes, las firmas y la moderación de las ideas, y también sale en `/ideas`. No se puede pedir dos veces el mismo, para que no se repartan las firmas. Detrás van los que hemos pensado nosotros, `DESPUES`, hasta que alguien los pide. Las firmas orientan: abrir uno es cosa de quien lleva la web. En `/administracion/ideas` hay un filtro para verlas.

**Las bases de un concurso** salen debajo de la papeleta mientras está abierto: los pasos, las reglas, un ejemplo, las plantillas y el encargo, un texto que se copia para dárselo a un agente de IA. Las escribe `src/lib/comun/bases.js` con lo que pone en `concursos.js` y con los mismos topes que comprueba el servidor, así que al cambiar un tope cambian solas. Las plantillas se dibujan en SVG, en `public/plantillas`, y `npm run plantillas` saca el PNG de cada una y el ejemplo, que lo dibuja el taller.

**La revisión.** Antes de publicar una candidatura, `src/lib/servidor/revisa.js` se la enseña a una IA externa. En el nombre y en el porqué busca insultos, odio, sexo y violencia; en las imágenes, solo sexo y violencia, así que un símbolo de odio dibujado hay que retirarlo a mano. Si algo no pasa, o si no contesta, no se publica nada. En local, para ver cómo queda, presenta algo que lleve la palabra «palabrota».

**Las imágenes de un concurso.** Cada candidatura al de la moneda y los billetes lleva hasta seis. El navegador las encoge antes de mandarlas. El servidor las vuelve a dibujar, que así se cae lo que llevaran escrito dentro, como el sitio donde se hizo la foto. Están en el almacén de Vercel y se ven en `/api/disenos/…`. Se borran al retirar la candidatura o al quitarse de la lista, y [el equipo](#el-equipo) puede retirar la de otra persona.

**El dinero** que se ve en la web es el que gana ese concurso, con su nombre y su primera imagen. Quien no tiene un diseño hecho lo dibuja en el taller, que le da tres imágenes: los ocho billetes por delante, la moneda por las dos caras y los ocho por detrás. Lo que se puede elegir ahí está en `src/lib/comun/disenos.js`, y el dibujo, en `dinero.js`.

**El retrato para X**, en `/perfil#retrato`, son dos imágenes para ponerse en X: la foto con el aro de la República, grabada o tal cual, y una cabecera con el cargo y dónde vives. Las dibuja el navegador y no se guardan ni se mandan a ningún sitio. Las sube cada cual: la web no puede cambiar nada en X.

**El buzón**, en `/perfil`, reúne lo que te ha pasado y lo que te toca: tu alta y tu nombramiento, quien llega a tu provincia, las firmas de tus ideas, cómo va tu candidatura o que te falta votar. Las cartas, menos las postales, no se guardan en ningún sitio: las escribe el navegador con lo que ya contestan `/api/panel`, `/api/ideas` y `/api/concursos`, así que quien estaba de antes encuentra también las suyas. De un voto solo se dice el recuento. Cuáles has abierto se apunta en tu navegador, y las que quedan son el número que sale encima de tu foto en la barra.

**Los avisos**, el número que sale al lado de Concursos, los calcula `src/lib/comun/avisos.js` con lo que contesta `/api/concursos`: que hay un concurso abierto, que te falta votar, que tu candidatura tiene más votos o que alguien ha ganado. Lo que ya has visto se apunta en tu navegador, no en la base.

**Las notificaciones** saltan al entrar, arriba a la derecha, tres como mucho y de una en una: lo tuyo, que es la carta sin abrir que más importa; lo que ha cambiado en el país desde tu última visita, y algo que puedes hacer. Las reglas están en `src/lib/comun/notificaciones.js`.

- Una visita acaba cuando se pasa media hora sin cambiar de página ni volver a la web. La primera vez, los cambios se cuentan desde que llegaste al país.
- Lo que puedes hacer es una cosa por visita, y la misma no vuelve en cinco días. Va primero lo que te falta, como jurar o votar; luego, lo que se ha estrenado en la web, y si no, una propuesta: firmar una idea, dar la bienvenida a quien acaba de llegar, citar a alguien.
- Lo que ya ha saltado, cuándo entraste y si las has silenciado, en los trámites de tu página, lo recuerda tu navegador, no la base. No llega nada al móvil con la web cerrada.
- No saltan en la portada, en la toma de posesión, en tu página ni en la administración. No se van solas: al bajar se recogen en una pestaña, y se cierran con la equis.
- Si publicas algo que la gente tenga que saber, añade su renglón arriba en `NOVEDADES`, con su fecha. Solo le sale a quien ya estaba.

**Las ideas**, en `/ideas`. Las propone y las firma quien ha entrado con X: tres al día por persona, sin contar las que retire, 280 caracteres, sin enlaces ni menciones. Salen al momento, sin revisión previa. Cada cual puede retirar las suyas, y [el equipo](#el-equipo), las de otras personas. Al quitarse alguien de la lista se van sus ideas y sus firmas.

- La tuya y las que has firmado se cuentan en X con el post ya escrito, que hace `cuentaIdea`, en `src/lib/comun/ideas.js`. Si la idea no cabe, se corta entre dos palabras. No dice de quién es, para que no le llegue un aviso por cada firma.
- El enlace es `/ideas/` y el `id` de la idea: la misma página, con esa la primera y en grande. Si se ha retirado, lo dice y sale la lista. Su imagen, `/ideas/…/pliego.png`, lleva lo que pide, pero no de quién es ni cuántas firmas tiene, porque lo que X ya ha guardado no se puede corregir.

**La lista** está en Postgres, en Supabase, y solo la toca el servidor. `lista.js` es la única puerta, y las ideas y los concursos pasan por ella para cambiar algo: la conexión está en `base.js`, y las tablas, en [`db/migraciones`](../db/migraciones). Si la base no contesta, se dice y se puede probar otra vez. Las fotos y las imágenes de los concursos están en Vercel Blob, y cada noche se guarda ahí una copia de la lista.

## El equipo

`/administracion` es para quien lleva la web. Se entra desde el perfil. Hay tres roles: superadmin, admin y moderador/a. Qué puede cada uno está en [SECURITY.md](../SECURITY.md#quién-puede-ver-y-cambiar-qué) y, en el código, en `src/lib/comun/equipo.js`.

**El rol** es una columna de `personas`, así que se va con la persona si se quita de la lista. El superadmin no se apunta ahí: es el DNIA número 1. Para usar un rol hay que haber entrado con X y tener guardado el número de la cuenta. Si está vacío, basta con cerrar la sesión y volver a entrar.

**El permiso** lo comprueba `src/lib/servidor/equipo.js`, y la página solo esconde lo que no se puede hacer. Las rutas de `/api/administracion` usan `mira`, para leer, y `hace`, para cambiar. Todo lo que se le hace a otra persona pasa por `sobre`, que vuelve a mirar el rol dentro de la transacción y que la otra persona esté por debajo.

**La cookie.** La de la sesión solo llega a `/api`. Quien tiene un rol lleva además `panel`, igual que esa y solo para `/administracion`, porque la página decide si existe antes de contestar. La pone `/api/lista`. La primera vez que se abre `/administracion` en un navegador aún no está: sale que la página no existe, llega la cookie y se recarga sola.

**Las personas** están en `personas.js`. La ficha de cada una va por su número, `/administracion/personas/7`, que no cambia de manos. Para cambiar un cargo se elige otra de las propuestas que ya tenía esa persona o se pega un tuit suyo, que se lee igual que cuando lo pega ella, con el mismo tope diario por conexión. No le gasta ninguno de sus cambios. A quien no tiene cargo se le pueden buscar los tuits con `buscaCargo`, las veces que haga falta y con el tope de `busca`. Si no sale ninguno queda por buscada, y al entrar ya no se le buscan solos. A mano solo lo escribe el superadmin: pasa las mismas reglas, tampoco se repite, y en el registro sale que es a mano. Quitar a alguien usa la misma función que cuando se quita ella. Cada admin puede quitar o vetar a diez personas en 24 horas, `QUITAR_AL_DIA`, contando lo que hay en el registro.

**Quién sale en la lista** según lo que se elige está en `quienes.js`, que usan también el buscador de ⌘K y la ficha. Lo elegido va en la dirección de la lista y en la de cada ficha, así que se vuelve donde se estaba y «Siguiente» pasa por las mismas personas.

**Un veto** es una fila de `vetos` con el número de la cuenta de X. La mira `entra`, en `lista.js`, antes de dejar pasar a nadie. Si no se sabe ese número, lleva la arroba, y `entra` la cambia por el número de la primera cuenta que llega con ella. La base también los hace cumplir, con el disparador `sin_veto` de `personas`: así valen aunque se vuelva a una versión de la web que no los mire.

**Las candidaturas y las ideas** se ven enteras en el panel, con las mismas funciones que sus páginas, `concursos` e `ideas`, así que tampoco dice quién ha votado. Para retirar algo se usan las rutas de siempre, `/api/concursos` y `/api/ideas`, que miran el rol.

**Volver a publicar una idea** que ha retirado el equipo lo hace solo el superadmin, desde el registro o desde la ficha de quien la propuso, con `recupera`, en `ideas.js`. Vuelve igual que estaba, porque al retirarla se apunta en el registro lo que hace falta. Quién la había firmado va aparte, en `firmas_retiradas`, y se borra a los 14 días con la copia de cada noche: pasado ese tiempo, vuelve sin firmas. Solo vuelve una vez, para no deshacer lo que después retire quien la propuso. Una candidatura no se puede recuperar, porque sus imágenes se borran al retirarla.

**Llevar los concursos** es solo del superadmin: cambiar el último día para votar, cerrar uno en el momento, volver a abrirlo y apuntar qué ha ganado. Está al final de `concursos.js`, en `src/lib/servidor`. Se guarda en la tabla `concursos`, que solo tiene los que se han tocado; de los demás vale la fecha del código. `concurso(id, l)`, en `src/lib/comun/concursos.js`, junta las dos cosas: quien necesite la fecha o el ganador tiene que darle lo que contesta `/api/concursos`.

- Se cierra siempre a las 23:59:59 en la península, y como mucho dentro de un año.
- Uno que espera no se puede cerrar, y su último día tiene que ser de después de cuando empieza o vuelve.
- Solo se apunta como ganadora la más votada, que es lo que dicen las bases, y con el concurso cerrado. Volver a abrirlo o retirarla quita lo apuntado.
- La tarjeta que sale en X al compartir un concurso puede tardar una hora en enseñar la fecha nueva.
- Si se vuelve a una versión de la web anterior a esto, vale otra vez la fecha del código.

**El registro** está en `registro.js`, y solo lo ve el superadmin. `apunta` se llama en la misma transacción que lo que se hace. Lo que se retira guarda su texto en otra tabla, `registro_textos`, que cuelga de quien lo escribió y se borra con esa persona. La base no deja cambiar ni borrar lo apuntado. Lo que se hace con `npm run lista` no queda ahí.

**El inicio** lo da `inicio.js`: cuánto hay y cuánto ha llegado cada uno de los últimos 30 días, en hora de España. No cuenta lo que se ha retirado ni lo de quien se ha ido, porque ya no está. «Lo último» son las altas, las ideas y las candidaturas y, para el superadmin, también lo que hay en el registro. «Hasta dónde llega la gente» son cinco cuentas: de quién ha participado no se saca la lista, porque ahí van los votos.

**Lo que hay por hacer** lo da `pendiente`, también en `inicio.js`, y se pide en todas las secciones, porque de ahí salen los números del menú. Lo monta `PorHacer.jsx`, que junta lo que falla, según el estado de la web, con los concursos que se acaban o que no tienen apuntada la ganadora, con quienes no tienen cargo y con lo que ha llegado sin mirar. Hasta dónde ha mirado cada cual se guarda en su navegador, en `mirado`: en otro aparato lleva su propia cuenta, y en uno nuevo se empieza sin nada por mirar. Lo suyo no cuenta.

**Lo que ya se ha visto** de cada sección se queda en la memoria de la pestaña, en `useTrae.jsx`: al volver sale al momento y se cambia cuando llega lo de ahora. Si el servidor contesta que ya no hay rol, se borra.

**El estado** lo da `estado.js`, también solo al superadmin: si los cambios están parados, las copias, los topes del día y si responden los servicios de fuera. Eso último va en otra petición, `?servicios`, porque puede tardar. Se les llama sin gastar: a la IA se le piden sus modelos, y a X, una dirección que sin un código no hace nada. Que respondan no quiere decir que quede saldo.

**Parar los cambios** cierra la lista, igual que `npm run base -- cierra`: `cambia`, en `lista.js`, no deja pasar nada y las rutas contestan 503 con `parada`, que la web explica. Solo valen, con `aunque`, reanudarlos, hacer una copia y cerrar la sesión propia. Como tampoco se puede entrar con X, para reanudarlos hace falta una sesión del superadmin que ya esté abierta, o `npm run base -- abre`.

Para añadir algo que pueda hacer el equipo:

1. Di desde qué rol se puede, en `DESDE`, en `src/lib/comun/equipo.js`, y ponlo en la tabla de `SECURITY.md`.
2. Hazlo con `sobre` y llama a `apunta`.
3. Escribe su frase en `src/componentes/administracion/Hecho.jsx` y ponlo en `HECHOS`.
4. Prueba en `test/equipo.test.mjs` quién puede y quién no.

## Qué tocar

| Quiero cambiar | Fichero |
|---|---|
| Colores, letras, medidas y piezas comunes | `src/componentes/diseno`: [la guía](../DESIGN.md) |
| La bandera y el escudo | Los trazos y lo que significa cada pieza, en `src/lib/comun/escudo.js`. `public/bandera.svg` y `public/plantillas/escudo.svg` llevan los mismos, copiados, y hay que cambiarlos a la vez |
| La portada | `src/componentes/portada/Portada.jsx` y las piezas que monta: `Alta`, `Dentro`, `Ahora`, que es la gente y lo último del BOS, y `EnElMapa` |
| El panel del país | `src/componentes/panel/Panel.jsx` y las piezas que monta; qué indicadores hay, qué se le propone a cada cual y qué sale en el Boletín, en `src/lib/comun/panel.js`; los datos, en `enPanel`, en `src/lib/servidor/lista.js` |
| La toma de posesión | Las escenas, en `src/componentes/jura/Jura.jsx`; la cartera, en `Cartera.jsx` y `cartera.js`, y lo que pasa con ella, en `Entrega.jsx`; las fórmulas y lo que se cuenta en X, en `src/lib/comun/jura.js`; quién puede jurar, en `jura`, en `src/lib/servidor/lista.js`; la notificación que lleva a ella, en `src/lib/comun/notificaciones.js` |
| Mi despacho | `src/componentes/perfil/Despacho.jsx`; la placa, en `Puerta.jsx`; las pestañas, en `Paginas.jsx` |
| El perfil y el pasaporte de otra persona | `src/componentes/perfil/Perfil.jsx` y las piezas que monta; qué visados hay, en `src/lib/comun/visados.js`; la tapa, en `tapa.js` |
| La barra y el pie | `src/componentes/comun/Barra.jsx`, con las cinco secciones y las páginas de cada una en `SECCIONES`, y `Pie.jsx`, que las saca de ahí |
| El fondo claro y la cabecera de cada página | `src/componentes/diseno/Tela.jsx` y `Cabecera.jsx`, con los grabados en `public/menu` |
| Lo que sale si una página no existe o se rompe | `src/app/not-found.jsx` y `src/app/error.jsx` |
| El retrato y la cabecera para X | El dibujo, en `src/lib/comun/perfilDeX.js`; cómo se eligen y se guardan, en `src/componentes/perfil/ParaX.jsx` |
| El buzón | Qué cartas llegan y qué dicen, en `src/lib/comun/buzon.js`; cuáles has abierto, en `src/componentes/comun/buzon.js`; cómo se ve, en `src/componentes/perfil/Buzon.jsx` |
| Las notificaciones | Cuáles saltan y qué dicen, en `src/lib/comun/notificaciones.js`; cuándo y dónde, en `src/componentes/comun/Notificaciones.jsx`; sus dibujos, en `DibujoDeNotificacion.jsx` |
| Los avisos de los concursos | `src/lib/comun/avisos.js`; cómo se ven, en `src/componentes/comun/Avisos.jsx` |
| El mapa | `src/componentes/mapa/Mapa.jsx`; las provincias y sus nombres, en `Territorio.jsx`; las fotos, en `Caras.jsx`; al lado, `Censo.jsx` y `Ficha.jsx` |
| Lo que dice un artículo de la Constitución | `src/componentes/constitucion/articulos.jsx`, y lo que va pegado al lado, en `anexos.jsx` y `dibujos.jsx` |
| Añadir un artículo, moverlo o decir si se puede enmendar | `src/lib/comun/constitucion.js`, y su texto, en `articulos.jsx` |
| Cómo se ve la Constitución | `src/componentes/constitucion/Constitucion.jsx`; el archivador, en `Carpeta.jsx`; la encuadernación, en `Encuadernado.jsx`; lo dorado de la tapa, en `hierros.js`; la piel, en `src/componentes/diseno/piel.js` |
| Los fundadores | `src/componentes/fundadores/Fundadores.jsx`, `src/app/api/fundadores/route.js` y `src/lib/servidor/fundadores.js` |
| Las etapas y lo que falta por decidir | `src/lib/comun/etapas.js`; el dibujo, en `src/componentes/ruta/Ruta.jsx` |
| Las ideas y las enmiendas | `src/componentes/ideas/Ideas.jsx`, `src/app/api/ideas/route.js` y `src/lib/servidor/ideas.js`; lo que se admite, en `src/lib/comun/textoDeIdea.js`; lo que se cuenta de ellas en X, en `src/lib/comun/ideas.js`, y su imagen, en `src/lib/servidor/tarjeta.js` |
| Abrir un concurso nuevo o cambiar los textos de uno | `src/lib/comun/concursos.js`. La fecha de uno que ya está abierto y lo que ha ganado se cambian en `/administracion/concursos`. Si es nuevo, también su artículo, en los dos ficheros de la Constitución |
| Aplazar un concurso o decir cuándo empieza | `desde` y `aplazado`, en `src/lib/comun/concursos.js` |
| Cómo se ven y cómo funcionan los concursos | `src/componentes/concursos/Concurso.jsx` y `Concursos.jsx`, `src/app/api/concursos/route.js` y `src/lib/servidor/concursos.js` |
| Cómo se pide el siguiente concurso | `src/componentes/concursos/Siguiente.jsx`; los que se ofrecen y cómo se ordenan, en `src/lib/comun/concursos.js` |
| Las bases de un concurso | Lo que solo tiene ese, en `src/lib/comun/concursos.js`; lo que tienen todos y el encargo para un agente de IA, en `bases.js`; cómo se ven, en `src/componentes/concursos/Bases.jsx` |
| Las plantillas | Su SVG, en `public/plantillas`. Después, `npm run plantillas` |
| Las imágenes de los concursos | Cuánto pueden pesar y medir, en `src/lib/comun/imagenes.js`; cómo se abren y se guardan, en `src/lib/servidor/imagenes.js`; cómo se revisan, en `revisa.js`; cómo se ven, en `src/componentes/concursos/Galeria.jsx` |
| El taller donde se dibujan la moneda y el billete | `src/componentes/concursos/Taller.jsx`; lo que se puede elegir, en `src/lib/comun/disenos.js`, y el dibujo, en `dinero.js` |
| Qué se cuenta de cada visita | `src/componentes/comun/visitas.js`. Si cambia, cambia también [lo que se guarda](../SECURITY.md#qué-se-guarda) |
| La página «Qué es» | `src/componentes/que-es/QueEs.jsx` |
| La página de marca | `src/componentes/marca`. La animación se calcula en `trazo.js`, a partir de los contornos de `trazos.json`; los colores, en `tintas.js`. Si cambian, cambia también [`BRAND.md`](../BRAND.md) |
| Buril, la letra de los titulares | La negra que lleva toda la web, en `src/lib/comun/letras`; la familia entera, que solo se pide en `/marca`, en `src/componentes/marca/letras`, y lo que se baja, en `public/marca/buril.zip`. Las tres cosas salen del mismo sitio: no cambies una sola |
| Nombres y chistes de las provincias | `src/lib/comun/provincias.js` |
| Qué países hay y cómo se llama cada embajada | `src/lib/comun/embajadas.js` |
| Las páginas de las provincias y lo que se cuenta de ellas en X | `src/componentes/provincias`; las cuentas, en `src/lib/comun/provincia.js` y `src/lib/comun/panel.js`; la imagen de X, en `src/lib/servidor/tarjeta.js` |
| Las citaciones y sus motivos | `src/componentes/citaciones` y `src/lib/comun/citaciones.js`; la imagen de X, en `src/lib/servidor/tarjeta.js`; lo que ve el equipo, en `src/componentes/administracion/Citaciones.jsx` y `src/lib/servidor/citaciones.js` |
| Las postales y sus mensajes | Las páginas, en `src/componentes/postales`; los mensajes, en `src/lib/comun/postales.js`; el dibujo, en `src/lib/comun/postal.js`; quién puede mandar una y a quién, en `src/lib/servidor/postales.js`; lo que ve el equipo, en `src/componentes/administracion/Postales.jsx` |
| El Boletín Oficial | `src/componentes/boletin`; qué sale en cada número, en `src/lib/comun/boletin.js`. El resumen del panel va aparte, en `src/lib/comun/panel.js` |
| El barómetro del CIX | La página, en `src/componentes/barometro`; cuándo se mira X y qué se guarda, en `src/lib/servidor/barometro.js`; las cuentas, lo que se cuenta en X y el logo, en `src/lib/comun/barometro.js`; la imagen, en `src/lib/servidor/tarjeta.js`; lo que ve el equipo, en `src/componentes/administracion/Barometro.jsx` |
| La página de la gente y el cargo del día | `src/componentes/gente` y `src/lib/comun/gente.js` |
| Las páginas de las embajadas y lo que se cuenta de ellas en X | `src/componentes/embajadas`; el latón y el esmalte de la placa, en `chapa.js`; qué se enseña de cada una, en `embajadas`, en `src/lib/servidor/lista.js`; la imagen de X, en `src/lib/servidor/tarjeta.js` |
| El dibujo del DNIA | `src/componentes/portada/Dnia.jsx`; en la tarjeta de X, `src/lib/servidor/tarjeta.js` |
| Lo que sale en X al compartir un enlace | `src/lib/servidor/cabeza.js`; las imágenes, en `src/lib/servidor/tarjeta.js` |
| El tono de los cargos y lo que queda fuera | `ENCARGO`, en `src/lib/servidor/cargo.js` |
| Entrar con X | `src/app/api/x`, `src/lib/servidor/x.js` y `src/lib/servidor/galletas.js`; a qué páginas se vuelve, en `src/lib/comun/vuelta.js` |
| Provincia, país, cargo, mapa y bajas | `src/app/api/lista/route.js` y `src/lib/servidor/lista.js` |
| Los roles y lo que puede cada uno | `src/lib/comun/equipo.js` y `src/lib/servidor/equipo.js` |
| El panel de `/administracion` | `src/componentes/administracion/Panel.jsx` y las secciones que monta; qué secciones hay, en `src/lib/comun/equipo.js`, y sus iconos, en `src/componentes/diseno/Icono.jsx` |
| Lo que se le puede hacer a una persona, y los vetos | `src/lib/servidor/personas.js`; cómo se ve, en `Personas.jsx` y `Ficha.jsx`, en `src/componentes/administracion` |
| El inicio, lo que hay por hacer y el estado del panel | `src/lib/servidor/inicio.js` y `estado.js`; cómo se ven, en `Inicio.jsx`, `PorHacer.jsx`, `Actividad.jsx` y `EstadoWeb.jsx`, en `src/componentes/administracion` |
| El registro | `src/lib/servidor/registro.js`; cómo se lee, en `src/componentes/administracion/Hecho.jsx` |
| Las tablas | Un fichero nuevo en `db/migraciones`: [cómo](base-de-datos.md#cambiar-las-tablas) |
| Las copias de seguridad | `src/lib/servidor/copia.js` y `src/app/api/copia` |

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
