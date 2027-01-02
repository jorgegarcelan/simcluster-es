# Diseño

Versión 1.18 · 2-1-2027

Tiene que parecer la web de una presidencia que se toma en serio una broma: bandera, mapa, sellos y papeles oficiales. El humor está en los textos, no en el dibujo.

Si vas a tocar algo que se ve, usa las variables y las piezas de esta guía antes de inventar otras. Una prueba comprueba que la guía y el código dicen lo mismo. Para hacer algo fuera de la web, como un cartel, la guía es [BRAND.md](BRAND.md).

| Qué | Dónde está |
| --- | --- |
| Colores, letras, tamaños, separaciones, sombras y movimiento | [`src/componentes/diseno/variables.css`](src/componentes/diseno/variables.css) |
| Botones, campos, enlaces y fondos | [`src/componentes/diseno/base.css`](src/componentes/diseno/base.css) |
| Las piezas: documento, titular, opciones, firma, lacre, sello, bandera | [`src/componentes/diseno`](src/componentes/diseno) |
| Lo que solo usa una página | Su CSS Module, en la carpeta de esa página de [`src/componentes`](src/componentes) |
| Las esquinas de la orla, la roseta y los hitos | [`scripts/orla.mjs`](scripts/orla.mjs), que los dibuja con `npm run orla` |

## 1. Principios

1. **Papeles sobre una mesa.** La página es una mesa clara y encima hay papeles: una Constitución, una papeleta, un pliego de firmas. Si lo que añades existe en papel, dibújalo como ese papel. Arriba, el título va de noche, con un grabado de lo que es cada sección.
2. **La tinta dice cómo está algo.** Lo decidido va impreso. Lo que va ganando o está por hablar, a lápiz. Lo que firma una persona, a boli. Lo que se cierra lleva lacre.
3. **El amarillo es para lo que se pulsa, para lo que es tuyo y para lo que te pide algo.** Lo último es una tarjeta entera, y como mucho una por página: qué te toca en el panel, el cargo del día en Gente, tu buzón, la citación o la postal que te llega, la encuesta que se está votando o la embajada que nadie ha abierto. Si en ella el botón principal también fuera amarillo, va en `--tinta`. Nada más va en amarillo.
4. **El dibujo va en serio.** Colores planos y grabado a línea. La luz y la sombra solo están en la cabecera, en la bandera y en lo que se podría coger. Sin brillos, personajes, iconos de relleno ni letreros en mayúsculas encima de los títulos.
5. **Nada acaba en pico.** Lo que se pulsa va muy redondeado; una tarjeta, con una curva continua, sin el codo de un círculo; y un documento, apenas matado, como el papel bueno. Hay nueve sitios que no son papeles sobre una mesa, sino una herramienta: `/administracion`, `/panel`, `/perfil`, `/provincias`, `/gente`, `/boletin`, `/concursos`, `/ideas` y `/citaciones`. Ahí lo que se usa va en tarjetas sin sombra, y las que llevan icono, siempre de línea, al lado del título. Las que son de lo mismo van juntas, en un tablero, con un filo entre casilla y casilla: sueltas, la página parece desordenada. Si además hay un papel, como la papeleta, la citación, un número del Boletín o tu pasaporte, es el único de la página. En las demás no hay más iconos que los de la barra.
6. **Cada función deja rastro.** Lo que alguien hace cambia algo que se ve: su pasaporte, el mapa, la Constitución o la portada. Y se puede contar: lo nuevo que se pueda hacer en la web sale con su botón para contarlo en X, uno solo, con el post ya escrito y un enlace que lleva a eso mismo. No le quita el puesto a lo principal, y no se publica nada hasta que la persona le da en X.

## 2. Variables

En un CSS Module no se escribe ningún color ni ninguna letra: se usa su variable. Los tamaños de texto y las separaciones, también.

```css
/* mal */ .aviso{padding:22px;background:#faf7ec;font-size:19px}
/* bien */ .aviso{padding:var(--sep-2);background:var(--fondo);font-size:var(--t-lectura)}
```

### 2.1 Color

| Variable | Valor | Para qué | Contraste |
| --- | --- | --- | --- |
| `--claro` | `#fbf9f3` | La mesa, que es el fondo de casi todas las páginas | |
| `--papel` | `#f7f4ea` | El fondo de los documentos | |
| `--papel-claro` | `#fffefb` | Las hojas sueltas: formularios, ideas, listas abiertas, sellos y lo que va pegado en la Constitución | |
| `--papel-voto` | `#eed3b3` | La papeleta de un concurso, como la del Senado, menos si está aplazado, los artículos que se están votando y la tarjeta del concurso en el panel y en la administración | |
| `--blanco` | `#fff` | El texto sobre verde y de noche, y el fondo de los campos | 8,3:1 sobre `--verde`, 18,7:1 sobre `--noche` |
| `--tinta` | `#17141f` | El texto sobre papel y sobre amarillo | 17,3:1 sobre `--claro`, 16,5:1 sobre `--papel`, 12,6:1 sobre `--papel-voto`, 11,6:1 sobre `--amarillo` |
| `--tinta-suave` | `#57505f` | El ejemplo que se ve en un campo vacío y, en el panel, la cifra de antes | 7,7:1 sobre `--blanco` |
| `--sepia` | `#2a1a10` | El texto de los documentos | 15,2:1 sobre `--papel` |
| `--noche` | `#03160f` | Lo oscuro: la cabecera, la barra, el menú, el pie, la portada y lo que hay detrás del mapa | 18,7:1 con `--blanco` |
| `--verde` | `#0b5a3c` | La orla, las barras y las casillas, los iconos de las tarjetas y las líneas del fondo | 7,8:1 sobre `--claro`, 7,5:1 sobre `--papel` |
| `--verde-oscuro` | `#07402b` | Las vitrinas, las provincias donde no vive nadie y la bandera donde le da la sombra | 11,8:1 con `--blanco` |
| `--verde-bandera` | `#138052` | La franja verde de la bandera grabada. Mezclado con `--papel`, las provincias con gente | |
| `--rojo` | `#b81c2c` | El lacre y las rosetas | 5,9:1 sobre `--papel`, 6,5:1 con `--blanco` |
| `--rojo-oscuro` | `#8c0f1e` | Los bordes de lo rojo, el esmalte de la placa de una embajada, algunos visados y la bandera donde le da la sombra | 9,5:1 con `--blanco` |
| `--rojo-bandera` | `#c81f30` | La franja roja de la bandera grabada | |
| `--piel` | `#6d1220` | Las tapas de piel de la Constitución y del pasaporte, y el lomo y las pestañas de la primera | |
| `--oro` | `#e2bd63` | Lo que va dorado sobre esa piel, el canto de las hojas, las anillas y el latón de la placa de una embajada. No es el amarillo: no dice que algo se pulse | 6,7:1 sobre `--piel` |
| `--amarillo` | `#ffc62e` | Lo que se pulsa y lo que es tuyo | |
| `--amarillo-claro` | `#ffd45f` | Lo mismo, al pasar por encima | |
| `--lapiz` | `#4b4a55` | Lo escrito a lápiz | 7,9:1 sobre `--papel` |
| `--boli` | `#1b2f6e` | Las firmas, la equis de la papeleta, los sellos de entrada del pasaporte, los tampones y el motivo de una citación | 11,4:1 sobre `--papel`, 8,7:1 sobre `--papel-voto`, 8,0:1 sobre `--amarillo` |
| `--velo` | `#02190f99` | La sombra que hace la ficha de una provincia al subir sobre el mapa, en el móvil | |

Tres cambian solas según dónde estés, así que son las que más se usan: `--fondo`, `--texto` y `--linea`, que es el color del texto al 28 % y sirve para separar. `--filo` es lo mismo, más suave:

| Variable | Valor | Para qué |
| --- | --- | --- |
| `--filo` | `color-mix(in srgb,currentColor 14%,transparent)` | El borde de una tarjeta, que sobre la mesa clara es lo que la separa, y el de la barra |

- Todo lo que es texto pasa de 4,5:1, y las cifras muy grandes, de 3:1. El rojo no va sobre el verde: no se distinguen.
- El color nunca es la única señal. Tu voto lleva equis y pone «Tu voto»; un concurso cerrado lleva lacre y pone «Ha ganado», y uno aplazado, además de ir en gris, lleva tampón y dice cuándo vuelve.
- No hay modo oscuro.

### 2.2 Letras

| Variable | Letra | Para qué |
| --- | --- | --- |
| `--letra-versal` | Buril Versal | El nombre de la página, vaya en `Titular` o con su frase a la derecha. En las imágenes que enseña X, la cifra grande. Nada más |
| `--letra-titular` | Buril Raya | Los demás titulares y las cifras, desde `--t-titulo-2`. Ya la llevan `h1` y `h2` |
| `--letra-lisa` | Buril Lisa | Lo mismo, de `--t-titulo-3` para abajo, y los sellos y tampones: ahí la raya se emborrona |
| `--letra-texto` | Special Gothic | Todo lo que no diga otra cosa |
| `--letra-libro` | Libre Caslon Text | Lo impreso en un documento, y el texto que propone la gente |
| `--letra-gotica` | Manufacturing Consent | «Nosotros, la gente» y los artículos. Nada más |
| `--letra-lapiz` | Nothing You Could Do | Lo que aún puede cambiar y, a boli, el motivo de una citación |
| `--letra-maquina` | Chivo Mono | Las dos líneas de máquina del pie y del DNIA |
| `--letra-firma-1` | Pinyon Script | Las firmas. Cada arroba tiene la suya, y de elegirla se encarga `Firma` |
| `--letra-firma-2` | Mrs Saint Delafield | Las firmas |
| `--letra-firma-3` | Herr Von Muellerhoff | Las firmas |

Las tres primeras son Buril, y es nuestra: Special Gothic Expanded One con las curvas más cuadradas. Lisa va sin nada más. Raya lleva una línea grabada en las mayúsculas y en los números, y Versal, en todas las letras: gorda en esas y fina en las minúsculas. La línea va por el centro del trazo, sigue la curva y acaba en punta, como la que abre un buril en la plancha de un billete. Las tres miden lo mismo, así que se cambia una por otra sin mover nada, y `mide` vale para todas. En la web van siempre en su peso más gordo. Los demás pesos, la cursiva y los otros cuatro cortes están en `/marca` y no se usan en el resto.

Se cargan en [`letras.js`](src/componentes/diseno/letras.js). No juntes `font:` y `font-stretch:` en la misma regla: al compilar se unen y el navegador descarta el resultado.

### 2.3 Tamaños de texto

| Variable | Valor | A 375 px | A 1440 px | Para qué |
| --- | --- | --- | --- | --- |
| `--t-nota` | `13px` | 13 | 13 | La letra pequeña. Es lo mínimo |
| `--t-texto` | `15px` | 15 | 15 | Botones, campos y datos |
| `--t-lectura` | `16px` | 16 | 16 | Los párrafos |
| `--t-entrada` | `clamp(17px,1.25vw,19px)` | 17 | 18 | La entradilla de una página |
| `--t-titulo-3` | `clamp(18px,1.4vw,21px)` | 18 | 20 | Los apartados |
| `--t-titulo-2` | `clamp(21px,1.8vw,28px)` | 21 | 26 | El título de un papel y las cifras |
| `--t-titulo-1` | `clamp(26px,2.5vw,38px)` | 26 | 36 | Las secciones |
| `--t-firma` | `clamp(22px,1.7vw,25px)` | 22 | 24 | Las firmas |

El título de la página va en la `Cabecera`, en `--t-titulo-1`, y se encoge si no cabe. Lo que llena su caja, como las letras de un sello, se mide en `cqw`. En px solo va el texto de un SVG.

### 2.4 Separaciones y medidas

| Variable | Valor | A 375 px | A 1440 px | Para qué |
| --- | --- | --- | --- | --- |
| `--sep-1` | `clamp(12px,.9vw,14px)` | 12 | 13 | Entre cosas de una misma lista |
| `--sep-2` | `clamp(14px,1.2vw,18px)` | 14 | 17 | El margen de dentro de una hoja |
| `--sep-3` | `clamp(18px,1.7vw,26px)` | 18 | 24 | Entre columnas |
| `--sep-4` | `clamp(24px,2.3vw,36px)` | 24 | 33 | Entre bloques |
| `--sep-5` | `clamp(32px,3.4vw,52px)` | 32 | 49 | Entre secciones |
| `--margen` | `clamp(4px,1.2vw,20px)` | 5 | 17 | El de dentro de un documento. Ya lo pone `Documento` |

| Variable | Valor | Para qué |
| --- | --- | --- |
| `--lado` | `clamp(16px,2.4vw,40px)` | Los lados de la página. El contenido va a todo el ancho y todas las páginas empiezan en la misma línea. Lo que no crece es la letra: en una pantalla grande caben más columnas |
| `--tope` | `1120px` | Lo más ancho que se abre el taller |
| `--barra` | `66px` | Lo que ocupa la barra. La cabecera sube eso para quedar detrás, y lo que se queda pegado arriba al bajar empieza debajo de ella: `top:calc(var(--barra) + 12px)`. En el móvil, 62 px |
| `--renglon` | `36em` | El ancho máximo de un párrafo |
| `--toque` | `36px` | El alto mínimo de lo que se pulsa con el ratón. En el móvil y donde se toca con el dedo vale 44 px, y no se baja de ahí |
| `--boton` | `36px` | El alto de un botón y de un campo. Con el dedo, 44 px |
| `--trazo` | `1.5px` | Los bordes que se tienen que ver |
| `--radio` | `10px` | Las esquinas de un campo y de una lista abierta |
| `--radio-boton` | `18px` | Las de un botón y las de una opción: la mitad de su alto, así que con el dedo son 22 px |
| `--radio-tarjeta` | `16px` | Las de una tarjeta y las de una hoja. Con la curva continua, 26 px, que a la vista son los mismos |
| `--radio-marco` | `28px` | Las de lo que lleva tarjetas dentro, para que las dos curvas vayan a la par. Con la curva continua, 48 px |
| `--radio-papel` | `8px` | Las de un documento: la Constitución, un número del Boletín, una citación |
| `--esquina` | `round` | La forma de esas esquinas, en `corner-shape`. Donde el navegador sabe hacer la curva continua vale `squircle`, y va siempre al lado del radio |
| `--abajo` | `0px` | Lo que ocupan, con su aire, las secciones de la barra, que en el móvil flotan abajo: ahí vale 64 px. Lo que se pegue al borde de abajo de la pantalla llega hasta el borde y deja ese sitio libre por dentro, para que no lo tapen y no asome nada alrededor |
| `--orla` | `round(clamp(30px,3.8vw,56px),1px)` | El ancho de la orla de un documento |
| `--orla-fina` | `round(clamp(24px,2.5vw,36px),1px)` | El de una orla cuando hay varias juntas |

- Dentro de una pieza, los huecos pequeños van en múltiplos de 4 px.
- Lo que va dentro de una lista abierta lleva `calc(var(--radio) - 4px)`, para que su curva vaya a la par de la de fuera.
- Se diseña primero a 375 px. Por debajo de 860 px todo va en una columna, y las secciones de la barra bajan al pie de la pantalla.

### 2.5 Sombras y movimiento

| Variable | Para qué |
| --- | --- |
| `--sombra-hoja` | Una hoja sobre la mesa |
| `--sombra-documento` | Un documento, que pesa más |
| `--sombra-objeto` | Lo que se podría coger: el DNIA. Va en `filter` |
| `--sombra-sello` | Lo que va pegado en un papel: los sellos de correos. Casi nada, lo justo para que se vea el dentado. Va en `filter` |
| `--sombra-lacre` | El lacre. Va en `filter` |
| `--tiempo-pluma` | Lo que se tarda en escribir una firma |
| `--curva-pluma` | Lo que se escribe o se entinta |
| `--curva-golpe` | Lo que cae: un sello, el lacre |
| `--curva-vuelta` | Lo que se da la vuelta o se posa: una moneda, una tapa, la hoja de una provincia en el móvil, el mapa al acercarse |

- Solo se mueve lo que se movería: la bandera ondea, una firma se escribe, un sello cae, una hoja se pasa. Una sección no entra flotando. El fondo se mueve como una tela, y tan poco que no se lleva la vista de lo que se lee.
- Con menos movimiento o sin JavaScript, todo está ya en su sitio. Lo consigue `@media (scripting:enabled) and (prefers-reduced-motion:no-preference)`: dentro va el estado de antes de moverse, y nunca fuera.

## 3. Piezas

| Pieza | Cómo se usa | Reglas |
| --- | --- | --- |
| **Mesa** | `class="mesa"` | El fondo claro. Detrás lleva una tela dibujada a líneas, muy tenue y con zonas lisas, como la de la bandera: la hace [`Tela.jsx`](src/componentes/diseno/Tela.jsx). Responde: cerca del cursor las líneas se abren, y al pulsar, o de vez en cuando, pasa una onda. Lo que hay dentro va en `--tinta` |
| **Noche** | `class="noche"` | Lo oscuro, con lo de dentro en `--blanco`: la cabecera, el pie y lo que hay detrás de un mapa. Ahí no sale la tela |
| **Cabecera** | `<Cabecera de="estado" titulo="Hoja de ruta" dice="El país se abre por etapas" />` | Lo primero de cada página: el título y una frase, de noche y por detrás de la barra, con el grabado de su sección a la derecha. `de` dice cuál: `pais`, `participa`, `estado`, `nosotros` o `panel`. Dentro caben los botones de la página. Si el título lo lleva ya un papel, va sin `titulo`, y el papel la pisa. Una tarjeta no la pisa nunca: solo lo que se podría coger, como la placa, el DNIA o el pasaporte, que va en `dibujo` si está al lado del título. El logo de una institución va en `logo`, a la izquierda del título, y en el móvil no sale. En `fondo` va lo que sustituya al grabado, como el rótulo de `/marca` |
| **Cix** | `<Cix />` | El logo del Centro de Investigaciones de X: las llaves del escudo y, dentro, un bocadillo con dos casillas, una marcada. De un solo color, el del texto. En la cabecera de `/barometro`, en su miniatura y en sus imágenes para X. Los trazos están en [`barometro.js`](src/lib/comun/barometro.js) |
| **Rótulo** | `<Rotulo dice="BURIL" caja={(w, h) => ({ x: 0, base: h, ancho: w })} />` | Una palabra en Buril grabada a líneas, como la bandera, con la luz detrás del cursor. Solo de noche, y solo para un nombre propio: el de la letra, en `/marca`, y el del país, en el pie. Con menos movimiento se queda quieto. Es un dibujo: si el nombre no está escrito cerca, hay que escribirlo |
| **Icono** | `<Icono de="gente" />` | Solo en las herramientas, `/administracion`, `/panel`, `/perfil`, `/provincias`, `/gente`, `/boletin`, `/concursos`, `/ideas` y `/citaciones`, y en las secciones de la barra. Una caja de 24, trazo de 2 px y el color del texto. Va siempre con su nombre escrito al lado, menos el de contar algo en X, que lleva `aria-label`. Los dibujos están todos en [`Icono.jsx`](src/componentes/diseno/Icono.jsx) |
| **Hoja** | `class="hoja"` | Un papel suelto encima de la mesa, sin orla: un formulario, una idea |
| **Documento** | `<Documento>` | Un papel oficial, con orla, roseta y margen. Para lo que tiene peso de ley. Si van varios juntos, `--orla:var(--orla-fina)` |
| **Titular** | `<Titular>Hoja de ruta</Titular>` | El `h1`. Ya lo pone `Cabecera`, y suelto solo va en `/mapa`. Solo admite texto. En el móvil, si es largo, se parte solo en dos líneas |
| **Botón** | `class="boton"` | Lo principal de cada bloque. Dice lo que hace: «Votar la moneda», no «Enviar» |
| **Botón hueco** | `class="boton hueco"` | Lo que acompaña al principal, o lo que se repite en una lista |
| **Enlace** | `<a>` o `class="enlace"` | Siempre subrayado. La clase es para un `button` que hace algo menor, como «Retirar» |
| **Campo** | `label` y `input`, `select` o `textarea` | Ya salen con su estilo. La etiqueta se ve siempre; el ejemplo de dentro no la sustituye |
| **Desplegable** | `label` y `select`, con `optgroup` si van por grupos | Para elegir entre muchas, como la provincia. También la lista abierta lleva el diseño de la web, salvo en Firefox, donde sale la del sistema |
| **Opciones a la vista** | `<Tramos nombre="Orden" opciones={[['votos', 'Más votadas'], ['nuevas', 'Más nuevas']]} vale={orden} pon={ponOrden} />` | Para elegir una entre pocas, hasta ocho. Con `rotulo`, el nombre también se ve. Con `lista` van una debajo de otra, la elegida en `--verde`, y caben hasta doce: es para las que son largas o llevan al lado cuántas hay, que va de tercero en cada opción |
| **Guía** | `label` y `<input type="range">` | Para lo que se ajusta a ojo, con el resultado al lado |
| **Avisos** | `<Avisos l={useAvisosAqui()} />` | Notas amarillas pegadas en la página. Solo para lo que ha cambiado o te toca hacer, y sale de datos: nunca un «Nuevo» puesto a mano. Al verlos dejan de contar en la barra |
| **Letra de un documento** | `class="libro"`, `class="gotica"`, `class="lapiz"` | Según lo que dice [§1](#1-principios) de la tinta |
| **Firma** | `<Firma a="ana" />` | A boli. Sale de la arroba, así que siempre es igual, y encoge si no cabe. Con `tuya`, subrayada en amarillo. Necesita cerca un `container-type:inline-size` |
| **Lacre** | `<Lacre className={css.lacre} />` | Solo en lo que ya está cerrado. Es cera, con la luz de arriba a la izquierda y el escudo apretado, y se entiende desde 12 px de ancho. El ancho se lo da la página |
| **Tampón** | `<p className="tampon">Aplazado</p>` | Una o dos palabras, con la tinta de los sellos, algo gastada por en medio, sobre un documento que está en trámite: una citación o un concurso aplazado. Uno por papel. Dónde cae lo dice la página, sin tapar nada que se pulse o se lea |
| **Buril** | `<Buril gira={-50} />` | La herramienta que graba la letra, dentro de un `<svg>` y con la punta en 0,0. Solo donde se graba algo: `/marca` y su miniatura. `<Viruta>`, al lado, es lo que va soltando |
| **Pluma** | `<Pluma gira={-40} />` | Con la que se firma, también dentro de un `<svg>` y con la punta en 0,0. Solo al lado de una firma: ahora, en el pliego |
| **Pliego** | `<Pliego i={idea} />` | Una hoja de firmas tumbada en la mesa, con la pluma encima. Para la idea que más lleva y para la miniatura de Ideas |
| **Sobre** | `<Sobre de="Registro Civil" a="@ana" donde="RAMdrid">…</Sobre>` | Un sobre con membrete y, por la ventanilla, para quién es y dónde está; dentro, la carta. Va todo en `em`, así que en pequeño se ve lo mismo. `--sale`, de 0 a 1, es cuánto asoma la carta, y con `abierto` sale entera para leerla. Para lo que le llega a alguien: las cartas del buzón y las citaciones |
| **Postal** | `<Postal d={{ p, e, de, para, donde, m, t }} />`, en `src/componentes/postales` | Una postal por las dos caras. Por delante, «Recuerdos de», el nombre en Buril Versal todo lo grande que quepa y la forma de la provincia en relieve; si es una embajada, el escudo. Por detrás, a boli, el mensaje, la firma y a quién va, con el sello y el matasellos con la fecha. La cara que se lee va encima y tapa solo una esquina de la otra. El sello es de la provincia, con el escudo: nunca lleva una cara |
| **Vitrina** | `className={vitrina.vitrina}`, de [`vitrina.module.css`](src/componentes/diseno/vitrina.module.css) | Un fondo de `--verde-oscuro` con la luz de arriba, donde se enseña un solo objeto: el diseño que va ganando, la idea con más firmas o la citación que se está escribiendo |
| **Sello** | `<Sello a="ana" n={1} />` | Un sello de correos a dos tintas: una para el marco, que va lleno, y otra para el retrato. La filigrana sale de la arroba, y no hay dos iguales. Para quien ha hecho el país, no para decorar. Pequeño, de unos 112 px: al lado va lo que ha hecho |
| **Matasellos** | `<Matasellos t="2026-12-20T12:00:00Z" a="ana" />` | La fecha en que llegó, medio encima del sello y medio en el papel. La fecha tiene que caer en el papel, que es donde se lee, y entonces no se escribe otra vez al lado |
| **Placa** | `<Placa e="CH" n={3} t={cuándo} />`, en `src/componentes/embajadas` | La de una embajada: una chapa de latón esmaltada en `--rojo-oscuro`, con cuatro tornillos, y el escudo y el nombre del país en relieve. El nombre va en las líneas en las que salga más grande. Sin `n`, aún no está abierta, y es la misma dibujada a lápiz en papel |
| **Puerta** | `<Puerta nombre="Notario/a de Cables" pie="Abierto el 1 de enero de 2027" />`, en `src/componentes/perfil` | La placa de un despacho: la misma chapa de la embajada, esmaltada en `--verde-oscuro`, con un cargo en lugar de un país. Con `lapiz`, en papel, para quien aún no lo tiene |
| **Piel** | `<Piel tapa={TAPA} cerrada className={css.cuero} />` | Una tapa de piel con lo que va en oro hundido encima, y la luz detrás del ratón. Solo para lo que es de piel de verdad, la Constitución, el pasaporte y la cartera del cargo, y para el metal de la placa de una embajada o de un despacho. `TAPA` dice qué se dora, como en [`tapa.js`](src/componentes/perfil/tapa.js) o en [`cartera.js`](src/componentes/jura/cartera.js), y, si no es piel, cómo le da la luz, como en [`chapa.js`](src/componentes/embajadas/chapa.js). Con `recorta`, solo se ve donde hay dibujo: así la cartera tiene asa y esquinas. Debajo va lo mismo en plano, por si no se puede pintar |
| **Escudo** | `<Escudo hueco="var(--papel)" />` | El de la bandera, suelto y del color del texto. `hueco` es el color de las líneas de dentro. Sus trazos y lo que significa cada pieza están en [`escudo.js`](src/lib/comun/escudo.js), y de ahí los sacan también el DNIA, la piel y las monedas |
| **Dinero** | `<Dinero x={dinero(concursos)} />` | El que va ganando: la primera imagen de su candidatura o, si no lleva, una moneda de muestra con su nombre grabado |
| **Moneda y billete** | `<Moneda d={d} nombre={nombre} />` y `<Billete d={d} nombre={nombre} de={persona} />` | Los que se dibujan en el taller. `MonedaEntera` y `BilleteEntero` tienen las dos caras y se les da la vuelta. Con `lapiz`, calcada, mientras no es de verdad |
| **Imágenes de una candidatura** | `<Galeria x={candidatura} />` | Una fila que se pasa de lado y se abre en grande al pulsarla. Cada imagen se ve entera, sin recortar |
| **Clip, celo, grapa y cantoneras** | `<Clip />`, `<Celo />`, `<Grapa />` y `<Cantoneras />`, de `Pegado.jsx` | Con lo que se sujeta un papel a otro. Uno por papel |
| **Bandera** | `<Bandera caja={…} />` | Ondea y está grabada a línea. Una por página, y grande. En pequeño, `/bandera.svg` |
| **Mapa** | `<Tierra por={…} soyYo={…} />` y `<Rotulos por={…} soyYo={…} />`, de `Territorio.jsx` | Van dentro de un `<svg>`, de abajo arriba. `por` dice quién vive en cada provincia, y `soyYo`, cuál es la tuya |
| **Relieve** | `<Relieve p="44" />`, en `src/componentes/mapa` | La forma de una provincia, en una pieza de latón amarillo con su canto. Una por página, de noche: la de su provincia y la de la página que no existe |
| **Actos** | `<Actos d={useDatos()} hechos={['/ideas']} />`, en `src/componentes/jura` | Lo que se puede hacer con un cargo: una ficha por cosa, con la miniatura del menú, un verbo y cómo está hoy. Ahí no se escribe a mano ninguna cifra |
| **Páginas** | `<Paginas />`, en `src/componentes/perfil` | Las pestañas de lo tuyo, como las de una carpeta, apoyadas en el borde de abajo de la cabecera. La abierta es del color de la mesa. Solo en `/perfil`: para elegir dentro de una página están las opciones a la vista |
| **Notificación** | `<Notificaciones />`, en `src/componentes/comun` | Una nota de papel que sale de tu foto, arriba a la derecha: quién la manda, un dibujo del menú, lo que pasa en una frase y un botón. Las pone la web sola, de una en una y tres como mucho por visita, y las que quedan asoman por debajo. No se van solas: se cierran o, al bajar, se recogen en una pestaña amarilla. Lo que se estrena en la web lleva su fecha y solo le sale a quien ya estaba |
| **Retrato** | `<Retrato de={persona} />` | La foto de carné. Quien no tiene foto lleva una figura grabada |
| **DNIA** | `<Dnia d={…} />` | Se dibuja en un lienzo. El ancho se lo da la página |
| **Un dibujo en un lienzo** | `useLienzo(pinta, cambia, letras)` | Lo pinta al acercarse a la pantalla y a la medida a la que se ve, para que no se emborrone. `letras` espera a que lleguen las tipografías que usa |
| **Girar con el ratón** | `<div {...inclina}><div>…</div></div>` | Para lo que se podría coger. En el móvil y con menos movimiento, quieto. Deja en `--luz`, `--luz-x` y `--luz-y` por dónde le da la luz |
| **Holograma** | Ya va en `<Dnia />` | El escudo que cambia de color con la luz, encima del DNIA. No sale en el que se guarda ni en el que enseña X, y no pasa de 0,45 de opacidad para que se lea lo de debajo |
| **Escribir al llegar** | `useVisto()` y `class="pluma"` | Lo que lleva `pluma` se escribe cuando entra en la pantalla. Para firmas y para lo escrito a mano |
| **Que un texto quepa** | `style={{ '--mide': mide(texto) }}` | Lo que ocupa en la letra de los titulares. Con `font-size:min(var(--t-titulo-1),100cqw/var(--mide))`, encoge si no cabe en su caja |
| **Solo para lectores de pantalla** | `class="oculto"` | Cuando lo que se ve no basta para entenderlo |

Una página nueva suele ser esto. En `src/componentes/presupuestos/Presupuestos.jsx`:

```jsx
import { Cabecera } from '../diseno/Cabecera.jsx'
import { Documento } from '../diseno/Documento.jsx'
import css from './presupuestos.module.css'

export function Presupuestos() {
  return (
    <main className="mesa">
      <Cabecera de="estado" titulo="Presupuestos" dice="En qué se gasta el país" />
      <Documento className={css.documento}>
        <h2>Partida de cafés</h2>
        <p className="libro">Se aprueba sola cada lunes.</p>
        <a className="boton" href="/ideas">Proponer otra partida</a>
      </Documento>
    </main>
  )
}
```

En `src/componentes/presupuestos/presupuestos.module.css`:

```css
.documento{margin:0 var(--lado) var(--sep-5)}
.documento h2{font-size:var(--t-titulo-2);line-height:1}
.documento p{max-width:var(--renglon);margin:var(--sep-1) 0 var(--sep-2);font-size:var(--t-lectura);line-height:1.5}
```

Y en `src/app/presupuestos/page.jsx`, la dirección y lo que enseñan X y Google:

```jsx
import { Presupuestos } from '../../componentes/presupuestos/Presupuestos.jsx'
import { cabeza } from '../../lib/servidor/cabeza.js'

export const metadata = cabeza({ ruta: '/presupuestos', titulo: 'Presupuestos del Simcluster', dice: 'En qué se gasta el país.' })

export default function PaginaDePresupuestos() { return <Presupuestos /> }
```

La barra y el pie ya salen. La barra es una cápsula de cristal oscuro a todo el ancho, encima de la cabecera, y se queda arriba al bajar, algo más opaca. Solo se va con la página en una pantalla muy baja, como un móvil tumbado. Lleva la bandera con el nombre, las secciones y, al otro lado, tu carné. Cada sección lleva su icono y abre un menú con una miniatura por página, dibujada en [`Miniaturas.jsx`](src/componentes/comun/Miniaturas.jsx) con datos de verdad. Al pasar el cursor o llegar con el teclado, la miniatura hace lo suyo una vez: el cartel de la provincia se da la vuelta, la pluma firma, la citación sale de su sobre. Un papel va con su letra menuda, tumbado y con sombra, como si estuviera en una mesa: en plano y con la letra gorda parece un dibujo. Lo que se abre y se cierra va con `--anda`, que pasa de 0 a 1; quieta ya se tiene que entender. En el móvil, las secciones flotan abajo, en su propia cápsula, y el menú sale encima de ellas. El pie lleva todas las páginas, que saca de las mismas secciones, la letra pequeña, el nombre del país en un rótulo de lado a lado y las dos líneas de máquina, como un DNI por detrás. Faltan dos cosas:

- Para que salga en la barra, se añade a su sección en `SECCIONES`, en [`Barra.jsx`](src/componentes/comun/Barra.jsx), con su miniatura. Las secciones son cinco y no se añaden más: en el móvil van las cinco abajo.
- La barra solo sabe quién eres si la página lo pregunta al abrirse, con `refresca()`, de [`sesion.js`](src/componentes/comun/sesion.js). Las que usan `useParticipa` ya lo hacen.

En un dibujo hecho en un lienzo no llega el CSS: el color se pide con `color('--verde')`, de [`color.js`](src/componentes/diseno/color.js).

## 4. Páginas

| Página | Qué papel es |
| --- | --- |
| `/` | De noche. Manda la bandera: el nombre va por encima, a todo el ancho, y el DNIA, por delante. Si ya es de alguien, el DNIA va en grande y encima del escudo, para verlo sin bajar. Si no has entrado, en su sitio está tu cartera, sin nombre, que lleva a la toma de posesión. Debajo, la gente, en una orla de fotos con la más reciente delante, y al lado, en papel, el BOS de hoy con lo último de cada clase. Después, un documento con el dinero que va ganando a un lado y los artículos en concurso al otro, y luego el mapa |
| `/panel` | El estado del país, igual para todo el mundo. Arriba, en amarillo, lo tuyo: tu DNIA y tres cosas que puedes hacer, cada una con la cifra que mueve, antes y después. A quien está en la lista y no ha entrado con X, el sitio se lo lleva eso: qué gana, el único botón amarillo de esa parte y, debajo, en renglones, lo demás. Lo demás son cuatro partes, cada una con su título y en un solo tablero de casillas que comparten borde: así no queda nada suelto. «Cómo va el país» lleva doce indicadores, que cuadran en seis, en cuatro, en tres y en dos columnas, y debajo el mapa, de noche, que se colorea por lo que se elija, con una provincia al lado. «Agenda 2027», lo que se hace entre todos, con una cara o una casilla por cada cosa. «Qué está pasando», el Boletín, un pliego de firmas y el concurso abierto. «Quién manda aquí», los puestos libres. En el móvil esas partes van en pestañas, que se quedan arriba al bajar, y se ve una; un enlace a algo de otra la abre. Toda casilla acaba en algo que se puede hacer. Lo que tiene fecha lleva una línea, y lo que es parte de un total, una barra, en `--verde` y sin leyenda. Lo que no existe, como el Gobierno, sale vacante y a lápiz: no se inventa ninguna cifra |
| `/jura` | La toma de posesión, a pantalla completa y sin barra: una escena por pantalla y una cosa que hacer en cada una. La bandera; el mapa con quien ya vive aquí, o la placa de la embajada si se viene de fuera; la fórmula, un papel en un atril, con lo que se dice a boli; y la cartera, de piel, con asa, cierre y cantoneras de latón, que llega sin nombre, se graba con el cargo y se abre levantando la solapa. Dentro, el DNIA y los actos, y debajo, la embajada y lo que sale en el BOS, con su botón para contarlo. Nada pasa solo ni hay un tiempo para contestar. Arriba a la derecha, siempre, «Ahora no» |
| `/perfil/despacho` | En la cabecera, la placa de la puerta con el cargo. Debajo, en una carpeta verde, el acta de la toma de posesión, con la fórmula y la firma a boli, o a lápiz si falta jurar. Al lado, en un tablero, por qué ese cargo, de quién viene la cartera, la embajada y la bandeja de asuntos, vacía hasta que haya Gobierno. Al final, los actos |
| `/perfil` y `/u/…` | A un lado, tu buzón, la tarjeta amarilla de la página: una caja de chapa abierta por delante, con las cartas de pie, una detrás de otra, y en el labio, la placa de quién es. Primero va lo que tienes pendiente. Una sin abrir es un sobre blanco con el asunto en negrita; una abierta tiene el papel más tomado y le asoma el forro. El matasellos lleva la fecha. Al pasar por una, sube un poco; al pulsarla, se lee saliendo de su sobre, con membrete y tampón, o sin sobre si es una postal, y lleva a donde se hace lo que pide. Al otro lado, un pasaporte de tapas de piel, abierto. En una página, el DNIA, el cargo y la firma; en la otra, sobre el escudo impreso en el papel, un visado por cada cosa que esa persona ha hecho, cada uno con su forma y con la tinta gastada de un sello de verdad. En el tuyo, lo que te falta va al pie, a lápiz, y lleva a donde se hace. Los botones van en la cabecera, con el nombre: dentro del pasaporte no hay ninguno. Debajo, tus cifras, la foto y la cabecera para X, montadas como se ven allí, lo que has presentado y los trámites, cada parte en su tablero. En la cabecera del de otra persona están mandarle una postal y, al lado, en hueco, presentarla en X. Lleva solo el pasaporte, lo que ha presentado y, si no tienes DNIA, cómo sacar el tuyo. Si no has entrado, está cerrado y se ve la tapa, que pisa la cabecera |
| `/constitucion` | Un archivador encuadernado en piel, como un código antiguo, con el título grabado en oro. Llega cerrado, y «Abrir» le da la vuelta a la tapa. Mientras está cerrado, al lado está el índice, con el número y el nombre de cada artículo, que lo abre por su hoja: el número va en claro si ya vale, de papeleta si se está votando y a rayas si falta por escribir. Dentro, los títulos en las pestañas y una hoja por artículo, con algo pegado en la de al lado: en la de la bandera, el cambio de git del que sale, y en la del escudo, sus piezas sueltas. Lo que se está votando va en papel de papeleta, con un hueco que se rellena a lápiz y, al cerrarse, a tinta. Compartir el artículo que está abierto es un solo enlace, debajo del archivador y al lado de «Leerla seguida», y no uno en cada hoja. Las enmiendas van grapadas a su artículo, y la última hoja es un artículo en blanco, por si alguien lo propone. Al final se firma por provincias y por embajadas: con más gente hay más hojas. «Leerla seguida» la deja como un documento, que es también lo que sale al imprimirla |
| `/concursos` | Un cartel a todo el ancho por concurso. A un lado, en una vitrina de `--verde-oscuro` con la luz de arriba, el diseño que va primero o, si no hay ninguno, lo que se va a cambiar, con la plantilla detrás. Al otro, de qué va, los tres primeros y una línea con sus fechas: lleno lo que ha pasado, hueco lo que falta y, en `--rojo`, el día de hoy. «Votar» y «Presentarse» son dos botones, con el de votar en amarillo, y cada uno lleva a su sitio. El que está aplazado va detrás de los que se votan, en gris, con el tampón y sin botón lleno, y los cerrados, al final, de dos en dos y con el lacre. Debajo, a un lado, los concursos que pide la gente, en renglones y por firmas, y después los que nadie ha pedido; al otro, las reglas |
| `/concursos/…` | A la izquierda, de qué va, cuánto falta y tu candidatura. Al lado, el único papel: una papeleta con una casilla por candidatura y sus imágenes. Se vota marcando una equis. Las que no son tuyas llevan al pie un enlace para enseñarlas en X, igual las hayas votado o no: el botón se queda para votar. En el móvil la papeleta va antes que el formulario, que tiene su botón arriba. Si está aplazado, el papel va en gris y no hay casillas, pero tu equis se queda puesta y los diseños siguen en color. Quien no tiene un diseño hecho se lo dibuja en el taller. Debajo, en tarjetas, las bases: los pasos, las reglas, un ejemplo, las plantillas para bajar y el encargo para un agente de IA, que se copia con un botón y se ve entero |
| `/fundadores` | Una hoja de un álbum de sellos: el primero, el de quien empezó el país, y los demás, por orden de llegada. Cada uno lleva el sello, pequeño, con el matasellos del día en que llegó, y debajo quién es y qué hizo. Al pie de la misma hoja, los huecos que quedan van en fila y dicen cómo entrar |
| `/ideas` | A la izquierda, los temas, con cuántas ideas tiene cada uno; en el móvil, en una fila que se arrastra. Arriba, donde se propone, que es amarillo si falta entrar. Debajo, la que más firmas lleva, en grande, con su pliego en una vitrina, y luego una tarjeta por idea: el tema, lo que dice, de quién es y un renglón de firmas con cuántas lleva. Lo tuyo va en amarillo. Las enmiendas también son ideas, y dicen a qué artículo van. Lo tuyo y lo que firmas se cuenta en X: con un botón hueco si es tuyo o lo acabas de firmar, y después con un enlace, para que lo que destaque sea firmar. Quien llega por uno de esos posts encuentra esa idea la primera y en grande; en el móvil, sin la vitrina, para que se vea el botón de firmar |
| `/citaciones` | A un lado, una tarjeta donde se escribe la arroba y se elige el motivo, con los diez a la vista; al otro, en una vitrina, la carta que le llega, saliendo de su sobre. En el móvil, la carta va antes. Sin arroba, el hueco va a lápiz |
| `/postales` | Como `/citaciones`: a un lado se escribe a quién, o se elige a quien acaba de llegar, y qué decirle; al otro, en la vitrina, la postal como va a quedar, sin matar. Al mandarla se mata el sello, y donde estaba lo que se escribe queda publicarla o mandar otra |
| `/postales/…` | La postal, y al lado, en la tarjeta amarilla, quién la manda y qué hacer con ella. Solo puede publicarla o romperla quien la mandó o quien la recibió |
| `/barometro` | El último resultado en la vitrina: con dos respuestas, dos trozos, cada uno con el ancho que le toca, y con más, barras. La más votada va en `--papel`. Al lado, en la tarjeta amarilla, la que se está votando, sin nada que diga quién gana. Si es la única, ocupa el ancho, con la pregunta a un lado y las respuestas al otro. Debajo, los anteriores, en tarjetas |
| `/citaciones/…` | Una carta del Registro Civil, abierta y encima de su sobre: la bandera, el nombre todo lo grande que quepa, el motivo a boli y el tampón de «Urgente», que pasa a «Compareció» cuando esa persona entra con X. Al lado, una hoja con qué hacer |
| `/hoja-de-ruta` | Una hoja con un hito por etapa, unidos por la trenza de la orla: lleno si ha llegado y hueco si falta. Las que están abiertas van arriba, impresas y con lo que está pasando. Las demás, debajo, en papel de borrador, con lo que está por decidir a lápiz y su casilla sin marcar |
| `/mapa` | Toda la página es de noche, con el mapa liso y las fotos de carné en su provincia. Al lado, el censo, que se cambia por la ficha de la provincia que se elige. La de Localhost, que está en el Atlántico, lleva a la gente por embajadas |
| `/provincias` | Un tablero con una casilla por provincia, con su forma recortada del mapa y su puesto, primero donde más gente vive. La tuya, en amarillo. Las que se han quedado vacías y las que están por estrenar van detrás, en el suyo, solo con el nombre y la forma a rayas |
| `/provincias/…` | En la cabecera, el nombre todo lo grande que quepa, sus cifras y la forma de la provincia en relieve, como en su cartel, o solo el contorno a rayas si no vive nadie. También ahí, quién la estrenó y qué día, si se sabe. Debajo, en un tablero, quién vive allí, con los sitios libres a rayas, el pique con la de al lado, la imagen que sale en X, su historia y lo que falta. Si no vive nadie, se busca a la primera persona |
| `/gente` | El cargo del día, en amarillo y con su foto en grande, y debajo un tablero con una casilla por persona, primero quien acaba de llegar. La tuya, en amarillo. Se busca por arroba, cargo o provincia |
| `/boletin` | Un número del BOS, el Boletín Oficial del Simcluster, como un diario oficial: un papel con el escudo en `--rojo` y las siglas en la cabecera, el número y la fecha en una banda, el sumario, y los apartados con números romanos, a dos columnas y en `--letra-libro`. Al pie, su código, como `BOS-2026-5`, y dónde se comprueba. Lo tuyo va en amarillo. Al lado, en tarjetas, si sales en él y los demás números, que se quedan a la vista al bajar |
| `/embajadas` | Las placas de todas, por su número, y debajo de cada una, quién está al frente. Al final, un hueco a rayas para la siguiente |
| `/embajadas/…` | La placa de la puerta y, debajo, una hoja con quién vive allí. Al lado, un documento con el embajador o la embajadora, que firma, y su historia. La placa y el documento pisan la cabecera. Si no hay nadie, «Vacante», a lápiz. Si aún no está abierta, la placa es de papel y va a lápiz, y al lado, en amarillo, se dice cómo abrirla |
| `/que-es` | El DNIA, en la cabecera, pisando un documento: cómo se entra, en cuatro pasos a lo ancho, y lo demás, a dos columnas |
| `/marca` | En la cabecera, en lugar del grabado, el nombre de la letra en un rótulo. Debajo, un tablero por parte. Buril va lo primero: para escribir con ella, con sus siete cortes, el abecedario con cada letra en grande entre sus pautas, los pesos y dónde va cada una; bajarla es la tarjeta amarilla. Después, cómo se ha hecho, en cinco pasos, de noche: la letra que se dibuja es la inicial de tu arroba, si has entrado, y la animación sale sola una vez, se puede parar y llevar a mano, y con menos movimiento está ya acabada. La bandera, con el cambio de git del que sale, y lo que no se hace con ella; el escudo, en grande, con lo que es cada una de sus cuatro piezas; los colores, en una tira como la que lleva al margen un pliego de imprenta, que se copian al pulsarlos; una muestra de cada papel en su vitrina, con el lacre en un sobre, el tampón en un expediente, la firma en un pliego y el sello en una carta, y cómo se escriben los textos |
| `/administracion` | Una herramienta encima de la mesa, como `/panel`. Ocupa todo el ancho de la pantalla, también en las grandes, y no lleva tela. La cabecera es una franja baja de `--noche`, con el nombre de la sección, su grabado y lo que se elige arriba del todo. El menú es una tarjeta de `--noche` a la izquierda, con un icono por sección, y la actual va en `--blanco`, como abajo en el móvil. Al lado, tableros de `--papel-claro` sin sombra: una casilla por idea y por candidatura, con quién la ha hecho arriba y lo que se puede hacer al pie, y en los demás, un renglón por persona o por cosa hecha. Cada concurso es el suyo, con sus fechas arriba. Lo que a alguien le falta va a lápiz. Los botones llevan el borde de 1 px y claro, porque hay uno por renglón, y lo que se elige entre pocas va en una sola pieza. La ficha de una persona lleva su DNIA encima de la mesa y, al lado, un renglón por dato, con su botón al final: lo que se rellena, lo que se pregunta antes de hacer algo y lo que ha pasado salen en ese mismo renglón. Las barras de la actividad van en `--verde`, sin leyenda: cada fila lleva su nombre y su total. El inicio empieza por lo que hay por hacer, en `--amarillo` mientras quede algo, y después van las cifras, cada una con su línea. Lo que ha llegado y no se ha mirado lleva su número en `--amarillo` en el menú, como los avisos en la barra de la web, y «Nueva» en su renglón. No lleva `Titular`, la barra ni el pie: es para trabajar. En el móvil, las cuatro secciones que más se usan van abajo, como las de la web, y «Más» abre el menú entero encima |
| La que no existe o se rompe | Solo la cabecera, más alta: qué ha pasado y un botón para seguir. Es `<Perdido titulo="…">`, de [`Perdido.jsx`](src/componentes/comun/Perdido.jsx). La que no existe es 404 Teruel, con su relieve al lado |

## 5. Bandera y mapa

- La bandera es fija: roja con un «−», verde con un «+» y el escudo entre llaves. Viene de un diff de git, que pone en rojo lo que se quita y en verde lo que se añade. Está en [`public/bandera.svg`](public/bandera.svg), y qué es cada pieza del escudo, en [BRAND.md](BRAND.md).
- El mapa va liso y de noche: el mar es el fondo, y encima, las provincias, sin tramas, sombras ni nada apilado. Cuanta más gente vive en una, más claro es su verde. Donde no vive nadie es oscura, y la tuya es la amarilla.
- Las fotos van una al lado de otra, sin montarse. Si no caben todas, las que faltan van en un número.
- El país se ve siempre entero, también en el móvil: ahí el dibujo se recorta por el mar y Canarias se arrima a la Península, como en los mapas del tiempo. No se arrastra. Es `<Lienzo>`, de [`Territorio.jsx`](src/componentes/mapa/Territorio.jsx), en la portada, en `/mapa` y en `/panel`.
- Los nombres de las provincias se ven siempre, también donde no vive nadie. En el móvil, con España entera, salen los que caben a un tamaño que se lea. En `/mapa`, al elegir una provincia el mapa se acerca a ella y entonces salen todos.
- Un nombre nuevo tiene que caber en el mapa y dejar que se reconozca la provincia. Están en [`src/lib/comun/provincias.js`](src/lib/comun/provincias.js).
- El DNIA se dibuja en [`dnia.js`](src/lib/comun/dnia.js), y las imágenes que enseña X, en [`tarjeta.js`](src/lib/servidor/tarjeta.js). Llevan sus propios colores porque también los dibuja el servidor.
- En X, cada imagen es un objeto del país sobre la noche, con el grabado de su sección detrás: el DNIA, el libro, la papeleta entrando en la urna, la carta en su sobre. A la izquierda, a lo sumo un dato y una frase, que se lean en un móvil; abajo, la bandera y la dirección. El papel, el latón, el plástico y el sobre son los de [`materiales.js`](src/lib/servidor/materiales.js).

## 6. Textos

- Cortos y como los diría una persona. No se explica el chiste.
- El título dice lo que hay en la página. No lleva antes un rótulo que lo anuncie.
- Los cargos no suponen el género de nadie: «Director/a General».
- Si algo falla, se dice qué ha pasado y qué se puede hacer: «No se han podido cargar las ideas. Probar otra vez».
- La Constitución habla como una de verdad: «Toda persona tiene el deber de conocerlo y el derecho a meterle palabras en inglés». La broma está en lo que manda, no en cómo lo dice, y no se guiña el ojo.
- Quien hace el país se llama «fundador», no «padre».

## 7. Accesibilidad

Antes de mandar un cambio que se ve:

- [ ] Está mirado a 375 y a 1440 px, y nada se sale por los lados. Tampoco con una arroba de 15 letras, que es lo más que deja X.
- [ ] El texto pasa de 4,5:1 sobre el fondo que lleve debajo, y las cifras muy grandes, de 3:1.
- [ ] Lo que se pulsa mide al menos 44 px de alto, salvo un enlace dentro de una frase, y se llega a ello con el teclado, con el foco a la vista.
- [ ] Un campo tiene su `label`. Un botón que no se explica solo, su `aria-label`.
- [ ] Lo que cambia sin recargar, como un error o un voto, va en un `role="status"`.
- [ ] Lo que se arrastra, como una hoja de la Constitución, se puede hacer también con un botón y con el teclado.
- [ ] Con menos movimiento se ve lo mismo, quieto.
- [ ] Está mirado sin entrar, dentro, vacío y con error.

## 8. Cómo añadir o cambiar algo

1. ¿Hay ya una variable o una pieza que sirva? Úsala, aunque no quede exactamente igual.
2. Si no la hay y se va a usar más de una vez, escríbela primero en esta guía, después en `variables.css` o en `src/componentes/diseno`, y úsala desde ahí.
3. Si es de una sola página, déjala en su CSS Module, hecha con las variables que hay.
4. Pasa `npm test`. [`diseno.test.mjs`](test/diseno.test.mjs) falla si hay un color o una letra fuera de `variables.css`, un tamaño de letra o un hueco puestos a ojo, o si esta guía y las variables no coinciden.
5. Si has cambiado un color, pasa `npm run orla` y corrige su contraste en [§2.1](#21-color): la prueba te dice cuánto da.
6. La PR lleva [capturas](CONTRIBUTING.md#capturas) del antes y el después.
